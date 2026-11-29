import * as THREE from 'three';
import type { ComponentId, CPUStateSnapshot } from '../../cpu/types/cpu.types';
import type { InstructionExecutionResult } from '../../cpu/types/event.types';
import type { Instruction } from '../../cpu/types/instruction.types';

// ============================================================================
// HELPER UTILITIES: TEXTURES, PINS, & LED INDICATORS
// ============================================================================

/**
 * Creates a high-resolution silkscreen texture via HTML5 2D Canvas.
 */
function createSilkscreenTexture(
  width: number,
  height: number,
  renderFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    renderFn(ctx, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Standard materials palette adhering to Modern Monochrome Tech Elegance
 */
const MAT_CERAMIC_BLACK = new THREE.MeshStandardMaterial({
  color: 0x1f2736,
  roughness: 0.28,
  metalness: 0.45,
});

const MAT_CERAMIC_DARK = new THREE.MeshStandardMaterial({
  color: 0x243042,
  roughness: 0.26,
  metalness: 0.45,
});

const MAT_CERAMIC_NAVY = new THREE.MeshStandardMaterial({
  color: 0x1a2b42,
  roughness: 0.25,
  metalness: 0.48,
});

const MAT_PCB_GREEN = new THREE.MeshStandardMaterial({
  color: 0x065f46,
  roughness: 0.28,
  metalness: 0.35,
});

const MAT_GOLD_METAL = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  roughness: 0.12,
  metalness: 0.96,
});

const MAT_SILVER_PIN = new THREE.MeshStandardMaterial({
  color: 0xf1f5f9,
  roughness: 0.10,
  metalness: 0.96,
});

/**
 * Adds an active simulation underglow halo
 */
function addActiveGlow(
  group: THREE.Group,
  length: number,
  width: number,
  height: number,
  color = 0x34d399
) {
  const glowGeo = new THREE.BoxGeometry(length + 0.08, 0.03, width + 0.08);
  const glowMat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.8,
    roughness: 0.3,
  });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  glow.position.y = -height / 2;
  group.add(glow);
}

/**
 * Generates dual-in-line through-hole pins with realistic right-angle bends
 */
function addDipPins(
  group: THREE.Group,
  length: number,
  widthDIP: number,
  pinCountPerSide: number,
  isGold = false
) {
  const pinMat = isGold ? MAT_GOLD_METAL : MAT_SILVER_PIN;
  const pinStep = (length - 0.5) / (pinCountPerSide - 1);

  for (let i = 0; i < pinCountPerSide; i++) {
    const xPos = -length / 2 + 0.25 + i * pinStep;

    // North Pin (extends horizontally then bends downwards)
    const pinNorthH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.3), pinMat);
    pinNorthH.position.set(xPos, -0.05, widthDIP / 2 + 0.15);
    group.add(pinNorthH);

    const pinNorthV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.04), pinMat);
    pinNorthV.position.set(xPos, -0.28, widthDIP / 2 + 0.28);
    group.add(pinNorthV);

    // South Pin
    const pinSouthH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.3), pinMat);
    pinSouthH.position.set(xPos, -0.05, -widthDIP / 2 - 0.15);
    group.add(pinSouthH);

    const pinSouthV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.04), pinMat);
    pinSouthV.position.set(xPos, -0.28, -widthDIP / 2 - 0.28);
    group.add(pinSouthV);
  }
}

/**
 * Adds an authentic pin-1 orientation notch and index dot
 */
function addNotchAndDot(group: THREE.Group, length: number, height: number, width: number) {
  // Pin-1 Notch
  const notchGeo = new THREE.CylinderGeometry(0.16, 0.16, height + 0.02, 16, 1, false, 0, Math.PI);
  const notchMat = new THREE.MeshStandardMaterial({ color: 0x111726, roughness: 0.5, metalness: 0.3 });
  const notch = new THREE.Mesh(notchGeo, notchMat);
  notch.rotation.y = Math.PI / 2;
  notch.position.set(-length / 2, 0, 0);
  group.add(notch);

  // Pin-1 Indent Dot
  const dotGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16);
  const dotMat = new THREE.MeshStandardMaterial({ color: 0x111726, roughness: 0.5, metalness: 0.3 });
  const dot = new THREE.Mesh(dotGeo, dotMat);
  dot.position.set(-length / 2 + 0.3, height / 2 + 0.005, width / 2 - 0.25);
  group.add(dot);
}

/**
 * Adds 8 bit LEDs showing real 8-bit register binary state
 */
function addBitLeds(
  group: THREE.Group,
  value: number,
  startX: number,
  y: number,
  z: number,
  spacing: number,
  activeColor = 0x34d399
) {
  for (let i = 7; i >= 0; i--) {
    const isSet = ((value >> i) & 1) === 1;
    const x = startX + (7 - i) * spacing;

    // LED Base Bezel
    const bezelGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.set(x, y, z);
    group.add(bezel);

    // Glowing LED Lens
    const lensGeo = new THREE.SphereGeometry(0.045, 12, 12);
    const lensMat = new THREE.MeshStandardMaterial({
      color: isSet ? activeColor : 0x1f2937,
      emissive: isSet ? activeColor : 0x000000,
      emissiveIntensity: isSet ? 0.9 : 0.0,
      roughness: 0.2,
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(x, y + 0.02, z);
    group.add(lens);
  }
}

// ============================================================================
// COMPONENT 1: ARITHMETIC LOGIC UNIT (ALU)
// ============================================================================
export function buildAluModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot,
  _lastResult: InstructionExecutionResult | null
) {
  const length = 3.8;
  const width = 1.6;
  const height = 0.44;

  // 1. Ceramic Body
  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const bodyMat = MAT_CERAMIC_NAVY;
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 12, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x38bdf8);
  }

  // 2. Silkscreen Top Plate with etched Arithmetic & Logic sub-blocks
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    // Border
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    // Header
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('CoreLab-8 ALU  [IC 74LS181-DUAL CASCADED]', 24, 38);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText('8-Bit High-Speed Arithmetic & Logic Combinational Core', 24, 60);

    // Internal Sub-Blocks
    // Arithmetic Block
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(24, 80, 210, 110);
    ctx.strokeStyle = '#0284C7';
    ctx.strokeRect(24, 80, 210, 110);
    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('ARITHMETIC UNIT', 40, 108);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px monospace';
    ctx.fillText('• 8-Bit Parallel Adder', 40, 134);
    ctx.fillText('• Two\'s Complement Sub', 40, 154);
    ctx.fillText('• Fast Carry-Lookahead', 40, 174);

    // Logic Block
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(258, 80, 228, 110);
    ctx.strokeStyle = '#10B981';
    ctx.strokeRect(258, 80, 228, 110);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('BITWISE LOGIC UNIT', 274, 108);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '12px monospace';
    ctx.fillText('• AND  • OR   • XOR', 274, 134);
    ctx.fillText('• NOT (Bit Invert)', 274, 154);
    ctx.fillText('• Direct Passthrough', 274, 174);

    // Port labels
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('INPUT A [7:0]   INPUT B [7:0]', 30, 220);
    ctx.fillText('FUNCTION SELECT S[3:0], M', 260, 220);
  });

  const topPlateGeo = new THREE.PlaneGeometry(length - 0.2, width - 0.15);
  const topPlateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.3 });
  const topPlate = new THREE.Mesh(topPlateGeo, topPlateMat);
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);

  // 3. Status Flags Quad LED Indicators on the chip top
  const flagLabels = [
    { name: 'Z', color: 0x34d399, active: snapshot.flags.zero },
    { name: 'C', color: 0xf59e0b, active: snapshot.flags.carry },
    { name: 'N', color: 0x38bdf8, active: snapshot.flags.negative },
    { name: 'V', color: 0xa855f7, active: snapshot.flags.overflow },
  ];

  flagLabels.forEach((flg, idx) => {
    const xPos = -0.5 + idx * 0.35;
    const yPos = height / 2 + 0.03;
    const zPos = -width / 2 + 0.25;

    // LED lamp
    const ledGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16);
    const ledMat = new THREE.MeshStandardMaterial({
      color: flg.active ? flg.color : 0x1f2937,
      emissive: flg.active ? flg.color : 0x000000,
      emissiveIntensity: flg.active ? 1.0 : 0.0,
      roughness: 0.2,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(xPos, yPos, zPos);
    group.add(led);
  });
}

// ============================================================================
// COMPONENT 2: GENERAL-PURPOSE REGISTERS (R0–R3 REGISTER FILE)
// ============================================================================
export function buildRegistersModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot,
  targetReg = 'R0'
) {
  // Modular PCB Carrier Board
  const pcbLen = 3.6;
  const pcbWid = 2.4;
  const pcbThk = 0.12;

  const pcbGeo = new THREE.BoxGeometry(pcbLen, pcbThk, pcbWid);
  const pcb = new THREE.Mesh(pcbGeo, MAT_PCB_GREEN);
  group.add(pcb);

  if (isSimActive) {
    addActiveGlow(group, pcbLen, pcbWid, pcbThk, 0x34d399);
  }

  // 4 Dual-In-Line Register ICs (R0, R1, R2, R3)
  const regList = ['R0', 'R1', 'R2', 'R3'] as const;
  const regColors: Record<string, number> = {
    R0: 0x34d399,
    R1: 0x38bdf8,
    R2: 0xf59e0b,
    R3: 0xa855f7,
  };

  regList.forEach((regName, idx) => {
    const isSelected = targetReg === regName;
    const regZ = -0.75 + idx * 0.5;

    // IC Body
    const icGeo = new THREE.BoxGeometry(2.0, 0.2, 0.36);
    const icMat = new THREE.MeshStandardMaterial({
      color: isSelected ? 0x2b3d54 : 0x1e2736,
      roughness: 0.28,
      metalness: 0.45,
    });
    const ic = new THREE.Mesh(icGeo, icMat);
    ic.position.set(-0.4, pcbThk / 2 + 0.1, regZ);
    group.add(ic);

    // Active selection halo
    if (isSelected) {
      const haloGeo = new THREE.BoxGeometry(2.05, 0.02, 0.42);
      const haloMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x059669,
        emissiveIntensity: 0.8,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(-0.4, pcbThk / 2 + 0.01, regZ);
      group.add(halo);
    }

    // Pins on IC
    addDipPins(group, 2.0, 0.36, 6, false);

    // Register 8-bit LED bit cells right on the PCB next to each register
    const regVal = snapshot.registers[regName];
    addBitLeds(group, regVal, 0.75, pcbThk / 2 + 0.02, regZ, 0.1, regColors[regName]);
  });

  // 2-to-4 Register Address Decoder chip in the upper-left corner
  const decGeo = new THREE.BoxGeometry(0.8, 0.16, 0.5);
  const decMat = MAT_CERAMIC_BLACK;
  const dec = new THREE.Mesh(decGeo, decMat);
  dec.position.set(-1.3, pcbThk / 2 + 0.08, -0.75);
  group.add(dec);

  // Silkscreen PCB Markings
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('CoreLab-8 MULTI-REGISTER FILE (IC 74LS377)', 20, 30);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText('4× 8-Bit Octal Flip-Flop Registers with Common Internal Bus', 20, 52);
    ctx.fillText('b7 b6 b5 b4 b3 b2 b1 b0', 330, 80);
  });
  const textPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(pcbLen - 0.2, pcbWid - 0.2),
    new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.5 })
  );
  textPlate.rotation.x = -Math.PI / 2;
  textPlate.position.y = pcbThk / 2 + 0.005;
  group.add(textPlate);
}

// ============================================================================
// COMPONENT 3: ACCUMULATOR (ACC)
// ============================================================================
export function buildAccumulatorModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 3.2;
  const width = 1.3;
  const height = 0.42;

  // Ceramic Body
  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_DARK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 10, true);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x38bdf8);
  }

  // Top Silkscreen with ALU loopback arrow
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('ACCUMULATOR (ACC)', 25, 45);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '15px sans-serif';
    ctx.fillText('Dedicated Primary Working Register • Single-Cycle ALU Feedback', 25, 75);

    // Diagram of feedback path
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 3;
    ctx.strokeRect(25, 100, 210, 70);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('8× D-FLIP-FLOPS', 50, 140);

    ctx.strokeStyle = '#F59E0B';
    ctx.strokeRect(265, 100, 215, 70);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('FAST ALU LOOPBACK', 285, 140);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '13px monospace';
    ctx.fillText('Outputs directly to ALU Input MUX A without Bus Contention', 25, 215);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.15),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);

  // 8 Bit LEDs showing real live Accumulator value
  addBitLeds(group, snapshot.registers.ACC, -length / 2 + 0.6, height / 2 + 0.02, width / 2 - 0.2, 0.25, 0x38bdf8);
}

// ============================================================================
// COMPONENT 4: PROGRAM COUNTER (PC)
// ============================================================================
export function buildProgramCounterModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 3.2;
  const width = 1.35;
  const height = 0.42;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 10, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x10b981);
  }

  // Top Silkscreen showing Incrementer (+1) and Parallel Jump Load Unit
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('PROGRAM COUNTER (PC)', 25, 42);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText('8-Bit Synchronous Counter & Instruction Pointer', 25, 68);

    // Internal Blocks
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(25, 95, 210, 75);
    ctx.strokeStyle = '#059669';
    ctx.strokeRect(25, 95, 210, 75);
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('+1 INCREMENTER', 55, 138);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(265, 95, 215, 75);
    ctx.strokeStyle = '#D97706';
    ctx.strokeRect(265, 95, 215, 75);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('JUMP LOAD (JMP/JZ)', 280, 138);

    ctx.fillStyle = '#E2E8F0';
    ctx.font = '13px monospace';
    ctx.fillText('Sequential: PC = PC + 1  |  Branch: PC = Target Address', 25, 215);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.15),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);

  addBitLeds(group, snapshot.registers.PC, -length / 2 + 0.6, height / 2 + 0.02, width / 2 - 0.2, 0.25, 0x10b981);
}

// ============================================================================
// COMPONENT 5: INSTRUCTION REGISTER (IR)
// ============================================================================
export function buildInstructionRegisterModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 3.2;
  const width = 1.3;
  const height = 0.42;

  // Split-Tone Body (Opcode Field = Cyan-tinted, Operand Field = Amber-tinted)
  const leftGeo = new THREE.BoxGeometry(length / 2, height, width);
  const leftMat = new THREE.MeshStandardMaterial({ color: 0x14344d, roughness: 0.28, metalness: 0.42 });
  const left = new THREE.Mesh(leftGeo, leftMat);
  left.position.x = -length / 4;
  group.add(left);

  const rightGeo = new THREE.BoxGeometry(length / 2, height, width);
  const rightMat = new THREE.MeshStandardMaterial({ color: 0x2a2238, roughness: 0.28, metalness: 0.42 });
  const right = new THREE.Mesh(rightGeo, rightMat);
  right.position.x = length / 4;
  group.add(right);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 10, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x38bdf8);
  }

  // Silkscreen displaying partitioned fields and live IR instruction
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#0B132B';
    ctx.fillRect(0, 0, w, h);

    // Left Field: Opcode
    ctx.fillStyle = '#0284C7';
    ctx.fillRect(15, 15, w / 2 - 25, h - 30);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('OPCODE FIELD', 40, 50);
    ctx.font = '14px monospace';
    ctx.fillText('Bits IR[7:4]', 40, 78);
    ctx.fillText('To Control Unit', 40, 105);
    ctx.fillStyle = '#7DD3FC';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(snapshot.irString || 'HALT', 40, 140);

    // Right Field: Operand / Address
    ctx.fillStyle = '#374151';
    ctx.fillRect(w / 2 + 10, 15, w / 2 - 25, h - 30);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('OPERAND FIELD', w / 2 + 30, 50);
    ctx.font = '14px monospace';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText('Bits IR[3:0]', w / 2 + 30, 78);
    ctx.fillText('Registers / Immed.', w / 2 + 30, 105);
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('Address Bus Feed', w / 2 + 30, 140);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.15),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);
}

// ============================================================================
// COMPONENT 6: MEMORY ADDRESS REGISTER (MAR)
// ============================================================================
export function buildMarModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 2.8;
  const width = 1.25;
  const height = 0.4;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 8, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0xf59e0b);
  }

  // Silkscreen showing Unidirectional Address Drive
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('MEMORY ADDRESS REGISTER (MAR)', 20, 45);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Unidirectional 8-Bit Address Buffer (IC 74LS374)', 20, 75);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(20, 105, 460, 60);
    ctx.strokeStyle = '#F59E0B';
    ctx.strokeRect(20, 105, 460, 60);
    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('INTERNAL BUS  ════>  [MAR]  ════>  RAM ADDRESS (A0-A7)', 30, 142);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '13px monospace';
    ctx.fillText('Isolates internal CPU activity from external SRAM address bus', 20, 210);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.15),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);

  addBitLeds(group, snapshot.registers.MAR, -length / 2 + 0.45, height / 2 + 0.02, width / 2 - 0.2, 0.25, 0xf59e0b);
}

// ============================================================================
// COMPONENT 7: MEMORY DATA REGISTER (MDR)
// ============================================================================
export function buildMdrModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot,
  currentInstruction: Instruction | null
) {
  const length = 2.8;
  const width = 1.35;
  const height = 0.4;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 8, true);

  const isStore = currentInstruction?.opcode === 'STORE';
  const isLoad = currentInstruction?.opcode === 'LOAD';

  if (isSimActive) {
    addActiveGlow(group, length, width, height, isStore ? 0xf59e0b : 0x38bdf8);
  }

  // Silkscreen showing Bi-Directional Bus Transceiver
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#38BDF8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('MEMORY DATA REGISTER (MDR)', 20, 45);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText('Bi-Directional 8-Bit Data Transceiver (IC 74LS245)', 20, 75);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(20, 105, 460, 60);
    ctx.strokeStyle = isStore ? '#F59E0B' : isLoad ? '#34D399' : '#4B5563';
    ctx.strokeRect(20, 105, 460, 60);
    ctx.fillStyle = isStore ? '#F59E0B' : isLoad ? '#34D399' : '#CBD5E1';
    ctx.font = 'bold 16px monospace';
    const dirText = isStore ? 'WRITE DIRECTION: CPU BUS ═══> RAM [D0-D7]' : isLoad ? 'READ DIRECTION: RAM [D0-D7] ═══> CPU BUS' : 'BIDIRECTIONAL BUFFER (DIR LINE CONTROLS I/O)';
    ctx.fillText(dirText, 30, 142);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '13px monospace';
    ctx.fillText('Buffers high-capacitance external memory bus from CPU registers', 20, 210);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.15),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);

  addBitLeds(group, snapshot.registers.MDR, -length / 2 + 0.45, height / 2 + 0.02, width / 2 - 0.2, 0.25, isStore ? 0xf59e0b : 0x38bdf8);
}

// ============================================================================
// COMPONENT 8: 256-BYTE DATA RAM
// ============================================================================
export function buildRamModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 4.2;
  const width = 1.8;
  const height = 0.46;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 14, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x10b981);
  }

  // Top Surface: 16×16 Memory Cell Matrix (representing the 256 bytes)
  const activeAddr = snapshot.registers.MAR;
  const activeRow = Math.floor(activeAddr / 16);
  const activeCol = activeAddr % 16;

  const texture = createSilkscreenTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0B0F19';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.fillStyle = '#34D399';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('CoreLab 256-BYTE STATIC RAM (SRAM)', 24, 38);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px monospace';
    ctx.fillText('Harvard Data Space • 256×8 Bits (0x00 - 0xFF)', 24, 62);

    // 16x16 Memory Cell Matrix
    const startX = 30;
    const startY = 85;
    const cellSize = 22;
    const gap = 6;

    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const x = startX + c * (cellSize + gap);
        const y = startY + r * (cellSize + gap);
        const isCurrentCell = isSimActive && r === activeRow && c === activeCol;

        ctx.fillStyle = isCurrentCell ? '#10B981' : '#1E293B';
        ctx.fillRect(x, y, cellSize, cellSize);

        if (isCurrentCell) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.strokeRect(x, y, cellSize, cellSize);
        }
      }
    }

    ctx.fillStyle = '#F59E0B';
    ctx.font = 'bold 16px monospace';
    ctx.fillText(`Active Cell: 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()} [Row ${activeRow}, Col ${activeCol}]`, 30, h - 20);
  });

  const topPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(length - 0.2, width - 0.2),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.35 })
  );
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = height / 2 + 0.005;
  group.add(topPlate);
}

// ============================================================================
// COMPONENT 9: CONTROL UNIT (CU - MICRO-SEQUENCER)
// ============================================================================
export function buildControlUnitModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const size = 2.6;
  const height = 0.36;

  const bodyGeo = new THREE.BoxGeometry(size, height, size);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_DARK);
  group.add(body);

  if (isSimActive) {
    addActiveGlow(group, size, size, height, 0xf59e0b);
  }

  // Central Gold Micro-Sequencer Silicon Die
  const dieGeo = new THREE.BoxGeometry(1.2, 0.02, 1.2);
  const die = new THREE.Mesh(dieGeo, MAT_GOLD_METAL);
  die.position.y = height / 2 + 0.01;
  group.add(die);

  // Gull-Wing Pins on all 4 sides (11 per side = 44 pins)
  const pinMat = MAT_GOLD_METAL;
  const pinsPerSide = 11;
  const step = (size - 0.4) / (pinsPerSide - 1);

  for (let i = 0; i < pinsPerSide; i++) {
    const p = -size / 2 + 0.2 + i * step;

    const pinN = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.35), pinMat);
    pinN.position.set(p, 0, size / 2 + 0.15);
    group.add(pinN);

    const pinS = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.35), pinMat);
    pinS.position.set(p, 0, -size / 2 - 0.15);
    group.add(pinS);

    const pinE = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.08), pinMat);
    pinE.position.set(size / 2 + 0.15, 0, p);
    group.add(pinE);

    const pinW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.05, 0.08), pinMat);
    pinW.position.set(-size / 2 - 0.15, 0, p);
    group.add(pinW);
  }

  // 5 T-State Ring Counter LEDs on top of the die
  const tStates = ['T0', 'T1', 'T2', 'T3', 'T4'];
  const curTState = snapshot.microStep?.tState || 'T0';

  tStates.forEach((t, idx) => {
    const angle = (idx / 5) * Math.PI * 2 - Math.PI / 2;
    const radius = 0.4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const isStepActive = curTState === t;

    const ledGeo = new THREE.SphereGeometry(0.05, 12, 12);
    const ledMat = new THREE.MeshStandardMaterial({
      color: isStepActive ? 0x34d399 : 0x374151,
      emissive: isStepActive ? 0x059669 : 0x000000,
      emissiveIntensity: isStepActive ? 1.0 : 0.0,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(x, height / 2 + 0.03, z);
    group.add(led);
  });
}

// ============================================================================
// COMPONENT 10: CENTRAL 8-BIT INTERNAL DATA BUS
// ============================================================================
export function buildBusModel(
  group: THREE.Group,
  isSimActive: boolean
) {
  const busLen = 4.6;
  const busWid = 2.0;
  const busThk = 0.1;

  const pcbGeo = new THREE.BoxGeometry(busLen, busThk, busWid);
  const pcb = new THREE.Mesh(pcbGeo, MAT_PCB_GREEN);
  group.add(pcb);

  if (isSimActive) {
    addActiveGlow(group, busLen, busWid, busThk, 0x34d399);
  }

  // 8 Parallel Golden Bus Traces (D7 to D0)
  for (let i = 0; i < 8; i++) {
    const traceGeo = new THREE.BoxGeometry(busLen - 0.3, 0.02, 0.08);
    const traceMat = new THREE.MeshStandardMaterial({
      color: isSimActive ? 0x34d399 : 0xfbbf24,
      emissive: isSimActive ? 0x059669 : 0x000000,
      emissiveIntensity: isSimActive ? 0.8 : 0.0,
      metalness: 0.9,
      roughness: 0.2,
    });
    const trace = new THREE.Mesh(traceGeo, traceMat);
    trace.position.set(0, busThk / 2 + 0.015, (i - 3.5) * 0.2);
    group.add(trace);
  }

  // Pull-Up Resistor Array (SIP-9 Pack) at Bus Termination
  const sipGeo = new THREE.BoxGeometry(0.2, 0.35, 1.6);
  const sipMat = MAT_CERAMIC_BLACK;
  const sip = new THREE.Mesh(sipGeo, sipMat);
  sip.position.set(busLen / 2 - 0.3, busThk / 2 + 0.18, 0);
  group.add(sip);

  // 3 Tristate Bus Tap Sockets
  for (let i = 0; i < 3; i++) {
    const tapGeo = new THREE.BoxGeometry(0.6, 0.2, 1.6);
    const tapMat = new THREE.MeshStandardMaterial({ color: 0x243242, roughness: 0.32, metalness: 0.45 });
    const tap = new THREE.Mesh(tapGeo, tapMat);
    tap.position.set(-1.4 + i * 1.4, busThk / 2 + 0.1, 0);
    group.add(tap);
  }
}

// ============================================================================
// COMPONENT 11: INSTRUCTION MEMORY (ROM / EPROM)
// ============================================================================
export function buildRomModel(
  group: THREE.Group,
  isSimActive: boolean
) {
  const length = 3.6;
  const width = 1.5;
  const height = 0.44;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_DARK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 12, true);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0x4f46e5);
  }

  // Quartz Window with visible Silicon Die & Wire Bonds
  const glassGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.04, 32);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.7,
    roughness: 0.06,
    metalness: 0.1,
    transmission: 0.92,
    thickness: 0.6,
    ior: 1.5,
  });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.set(0, height / 2 + 0.01, 0);
  group.add(glass);

  // Silicon Microchip Die inside window
  const dieGeo = new THREE.BoxGeometry(0.48, 0.02, 0.48);
  const dieMat = new THREE.MeshStandardMaterial({
    color: 0x6366f1,
    metalness: 0.9,
    roughness: 0.15,
    emissive: isSimActive ? 0x4f46e5 : 0x000000,
    emissiveIntensity: isSimActive ? 0.8 : 0.0,
  });
  const die = new THREE.Mesh(dieGeo, dieMat);
  die.position.set(0, height / 2 - 0.04, 0);
  group.add(die);
}

// ============================================================================
// COMPONENT 12: STATUS FLAGS REGISTER (FLAGS)
// ============================================================================
export function buildFlagsModel(
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot
) {
  const length = 2.6;
  const width = 1.25;
  const height = 0.38;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 8, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0xa855f7);
  }

  // 4 Status Flags (Z, C, N, V) LED indicators
  const flagDefs = [
    { name: 'Z', color: 0x34d399, active: snapshot.flags.zero },
    { name: 'C', color: 0xf59e0b, active: snapshot.flags.carry },
    { name: 'N', color: 0x38bdf8, active: snapshot.flags.negative },
    { name: 'V', color: 0xa855f7, active: snapshot.flags.overflow },
  ];

  flagDefs.forEach((flg, idx) => {
    const x = -0.6 + idx * 0.4;
    const ledGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const ledMat = new THREE.MeshStandardMaterial({
      color: flg.active ? flg.color : 0x1f2937,
      emissive: flg.active ? flg.color : 0x000000,
      emissiveIntensity: flg.active ? 1.0 : 0.0,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(x, height / 2 + 0.04, 0);
    group.add(led);
  });
}

// ============================================================================
// MASTER REGISTRY DISPATCHER
// ============================================================================
export function buildComponentModel(
  componentId: ComponentId,
  group: THREE.Group,
  isSimActive: boolean,
  snapshot: CPUStateSnapshot,
  lastResult: InstructionExecutionResult | null,
  currentInstruction: Instruction | null
) {
  while (group.children.length > 0) {
    const obj = group.children[0];
    group.remove(obj);
  }

  switch (componentId) {
    case 'ALU':
      buildAluModel(group, isSimActive, snapshot, lastResult);
      break;

    case 'R0':
    case 'R1':
    case 'R2':
    case 'R3':
      buildRegistersModel(group, isSimActive, snapshot, componentId);
      break;

    case 'ACC':
      buildAccumulatorModel(group, isSimActive, snapshot);
      break;

    case 'PC':
      buildProgramCounterModel(group, isSimActive, snapshot);
      break;

    case 'IR':
      buildInstructionRegisterModel(group, isSimActive, snapshot);
      break;

    case 'MAR':
      buildMarModel(group, isSimActive, snapshot);
      break;

    case 'MDR':
      buildMdrModel(group, isSimActive, snapshot, currentInstruction);
      break;

    case 'RAM':
      buildRamModel(group, isSimActive, snapshot);
      break;

    case 'CONTROL_UNIT':
      buildControlUnitModel(group, isSimActive, snapshot);
      break;

    case 'INTERNAL_BUS':
    case 'ADDRESS_BUS':
    case 'DATA_BUS':
    case 'INSTRUCTION_BUS':
    case 'CONTROL_BUS':
      buildBusModel(group, isSimActive);
      break;

    case 'INSTRUCTION_MEMORY':
      buildRomModel(group, isSimActive);
      break;

    case 'FLAGS':
    case 'FLAG_Z':
    case 'FLAG_C':
    case 'FLAG_N':
    case 'FLAG_V':
      buildFlagsModel(group, isSimActive, snapshot);
      break;

    default:
      buildRegistersModel(group, isSimActive, snapshot, 'R0');
      break;
  }
}
