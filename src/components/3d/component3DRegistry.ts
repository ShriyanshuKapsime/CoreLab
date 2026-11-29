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

  // 2. Realistic Industrial IC Silkscreen (Texas Instruments SN74LS181 dual-ALU style)
  const texture = createSilkscreenTexture(1024, 512, (ctx, w, h) => {
    // Dark ceramic matte surface
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    // Bevel margin border (etched silver)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.strokeRect(16, 16, w - 32, h - 32);

    // Pin-1 notch indicator on left
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(20, h / 2, 28, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.stroke();

    // Pin-1 orientation dot
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(60, 48, 8, 0, Math.PI * 2);
    ctx.fill();

    // Manufacturer & Part Number
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 36px monospace';
    ctx.fillText('SN74LS181N', 100, 64);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('MALAYSIA 8432A  [TI-LOGIC]', 420, 64);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '18px monospace';
    ctx.fillText('8-BIT HIGH-SPEED ARITHMETIC LOGIC UNIT / FUNCTION GENERATOR', 100, 96);

    // Divider line
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, 115);
    ctx.lineTo(w - 40, 115);
    ctx.stroke();

    // North Pin Legend (Real 74LS181 pinout)
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('13:A0  14:B0  15:S3  16:S2  17:S1  18:S0  19:Cn  20:M   21:F0  22:F1  23:F2  24:VCC', 60, 142);

    // Dual Cascaded 4-Bit Core Schematic
    ctx.strokeStyle = '#334155';
    ctx.fillStyle = '#0f172a';
    ctx.lineWidth = 2;

    // Core 0 (Low Nibble BITS 0..3)
    ctx.fillRect(60, 165, 410, 180);
    ctx.strokeRect(60, 165, 410, 180);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('ALU CORE 0  [BITS 3..0]', 85, 202);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('• 4-Bit Full Parallel Adder', 85, 235);
    ctx.fillText('• 16 Arithmetic Functions (M=0)', 85, 265);
    ctx.fillText('• 16 Bitwise Logic Modes (M=1)', 85, 295);
    ctx.fillText('• Fast Carry-Lookahead Out', 85, 325);

    // Core 1 (High Nibble BITS 4..7)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(520, 165, 430, 180);
    ctx.strokeRect(520, 165, 430, 180);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('ALU CORE 1  [BITS 7..4]', 545, 202);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('• Cascaded Carry-In from Core 0', 545, 235);
    ctx.fillText('• Ripple-Free High-Speed Bypass', 545, 265);
    ctx.fillText('• Open-Collector A=B Comparator', 545, 295);
    ctx.fillText('• Status Flags Evaluator (Z,C,N,V)', 545, 325);

    // Status Flags Panel Label
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('LIVE STATUS FLAGS REGISTER (Z, C, N, V):', 60, 395);

    // South Pin Legend
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('1:B1   2:A1   3:A=B  4:G    5:P    6:Cn+4 7:F3   8:F4   9:F5   10:F6  11:F7  12:GND', 60, 480);
  });

  const topPlateGeo = new THREE.PlaneGeometry(length - 0.2, width - 0.15);
  const topPlateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.28, metalness: 0.35 });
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

    // Silkscreen part marking on each register IC
    const regTex = createSilkscreenTexture(256, 64, (tctx, tw, th) => {
      tctx.fillStyle = isSelected ? '#1e293b' : '#0f172a';
      tctx.fillRect(0, 0, tw, th);
      tctx.fillStyle = isSelected ? '#34d399' : '#cbd5e1';
      tctx.font = 'bold 24px monospace';
      tctx.fillText(`${regName} [74LS377N]`, 16, 42);
    });
    const regLabel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.3),
      new THREE.MeshStandardMaterial({ map: regTex, roughness: 0.3, metalness: 0.3 })
    );
    regLabel.rotation.x = -Math.PI / 2;
    regLabel.position.set(-0.4, pcbThk / 2 + 0.205, regZ);
    group.add(regLabel);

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

  // Top Silkscreen (TI 74LS377 Octal D-Register with Dedicated ALU Loopback)
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SN74LS377N  [ACC]', 25, 42);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('ACCUMULATOR REGISTER', 260, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('OCTAL D-TYPE FLIP-FLOP WITH CLOCK ENABLE', 25, 68);

    // Schematic loopback path
    ctx.strokeStyle = '#334155';
    ctx.fillStyle = '#0f172a';
    ctx.lineWidth = 1.5;

    ctx.fillRect(25, 90, 215, 65);
    ctx.strokeRect(25, 90, 215, 65);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('8x D-FLIP FLOPS', 40, 118);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('• Edge-Triggered Clock', 40, 140);

    ctx.fillRect(265, 90, 220, 65);
    ctx.strokeRect(265, 90, 220, 65);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('ALU FEEDBACK PATH', 280, 118);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('• Direct MUX A Feed (No Bus Contention)', 280, 140);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('LIVE 8-BIT OUTPUT REGISTER VALUE (D7..D0):', 25, 195);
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

  // Top Silkscreen (Dual 74LS161 Synchronous Presettable 4-Bit Binary Counters)
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SN74LS161AN  [PC]', 25, 42);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('PROGRAM COUNTER', 280, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('8-BIT SYNCHRONOUS PRESETTABLE BINARY COUNTER', 25, 68);

    // Internal Blocks
    ctx.strokeStyle = '#334155';
    ctx.fillStyle = '#0f172a';
    ctx.lineWidth = 1.5;

    ctx.fillRect(25, 90, 215, 65);
    ctx.strokeRect(25, 90, 215, 65);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('+1 INCREMENTER', 40, 118);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('• Sequential Fetch: PC = PC + 1', 40, 140);

    ctx.fillRect(265, 90, 220, 65);
    ctx.strokeRect(265, 90, 220, 65);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('PARALLEL LOAD', 280, 118);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('• Branch Jump (JMP, JZ, JNZ)', 280, 140);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('CURRENT INSTRUCTION POINTER (ROM ADDRESS 0x00..0xFF):', 25, 195);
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

  // Silkscreen displaying partitioned fields and live IR instruction (TI SN74LS377 Octal Latch)
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Left Field: Opcode (Bits 7..4)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(25, 30, w / 2 - 40, h - 60);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(25, 30, w / 2 - 40, h - 60);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('OPCODE [IR 7..4]', 45, 62);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Feeds Control Unit Decoder', 45, 90);
    ctx.fillText('Operation Class / Mnemonic', 45, 115);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`OP: ${snapshot.irString || 'NOP'}`, 45, 160);

    // Right Field: Operand / Address (Bits 3..0)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w / 2 + 15, 30, w / 2 - 40, h - 60);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(w / 2 + 15, 30, w / 2 - 40, h - 60);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('OPERAND [IR 3..0]', w / 2 + 35, 62);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Target Register / Immediate', w / 2 + 35, 90);
    ctx.fillText('Memory Address Coordinates', w / 2 + 35, 115);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`REG / ADDR BUS FEED`, w / 2 + 35, 160);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px monospace';
    ctx.fillText('SN74LS377N  •  OCTAL INSTRUCTION LATCH  •  LATCHED ON T1 CYCLE', 45, 215);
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

  // Silkscreen showing Unidirectional Address Drive (TI SN74LS374 Octal D-Register)
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SN74LS374N  [MAR]', 20, 42);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('MEMORY ADDRESS REGISTER', 260, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('UNIDIRECTIONAL 8-BIT ADDRESS BUS DRIVER (A7..A0)', 20, 68);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 95, w - 40, 65);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 95, w - 40, 65);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('INTERNAL BUS', 35, 132);

    ctx.fillStyle = '#94a3b8';
    ctx.fillText('────────►', 170, 132);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('[ MAR BUFFER ]', 260, 132);

    ctx.fillStyle = '#94a3b8';
    ctx.fillText('────────►', 400, 132);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('SRAM A[7:0]', 400, 150);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('CURRENT ADDRESS VALUE (A7..A0):', 20, 195);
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

  // Silkscreen showing Bi-Directional Bus Transceiver (TI SN74LS245 Octal Bus Transceiver)
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('SN74LS245N  [MDR]', 20, 42);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('MEMORY DATA REGISTER', 260, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('BI-DIRECTIONAL OCTAL BUS TRANSCEIVER (D7..D0)', 20, 68);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 95, w - 40, 65);
    ctx.strokeStyle = isStore ? '#fbbf24' : isLoad ? '#34d399' : '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 95, w - 40, 65);

    const dirText = isStore
      ? 'WRITE: CPU DATA BUS  ────────►  SRAM D[7:0]'
      : isLoad
        ? 'READ: SRAM D[7:0]  ────────►  CPU DATA BUS'
        : 'STANDBY: 3-STATE HIGH-IMPEDANCE ISOLATION';

    ctx.fillStyle = isStore ? '#fbbf24' : isLoad ? '#34d399' : '#94a3b8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(dirText, 35, 134);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('BUFFERED DATA BUS VALUE (D7..D0):', 20, 195);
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
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Title
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('HM6264LP-12  [SRAM]', 30, 42);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('256-BYTE STATIC RAM', 300, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('HIGH-SPEED CMOS STATIC RAM • HARVARD DATA SPACE (0x00..0xFF)', 30, 68);

    // 16x16 Memory Cell Matrix
    const startX = 30;
    const startY = 88;
    const cellSize = 22;
    const gap = 6;

    for (let r = 0; r < 16; r++) {
      for (let c = 0; c < 16; c++) {
        const x = startX + c * (cellSize + gap);
        const y = startY + r * (cellSize + gap);
        const isCurrentCell = isSimActive && r === activeRow && c === activeCol;

        ctx.fillStyle = isCurrentCell ? '#10b981' : '#0f172a';
        ctx.fillRect(x, y, cellSize, cellSize);

        ctx.strokeStyle = isCurrentCell ? '#34d399' : '#1e293b';
        ctx.lineWidth = isCurrentCell ? 2 : 1;
        ctx.strokeRect(x, y, cellSize, cellSize);
      }
    }

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`ACTIVE ADDRESS: 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()} [ROW ${activeRow}, COL ${activeCol}] • ACCESS TIME: 120ns`, 30, h - 22);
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
  const size = 2.8;
  const height = 0.38;

  const bodyGeo = new THREE.BoxGeometry(size, height, size);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_DARK);
  group.add(body);

  addNotchAndDot(group, size, height, size);

  if (isSimActive) {
    addActiveGlow(group, size, size, height, 0xf59e0b);
  }

  // Central Anodized Aluminum Microcode Heat-Spreader
  const lidGeo = new THREE.BoxGeometry(size - 0.5, 0.03, size - 0.5);
  const lidMat = new THREE.MeshStandardMaterial({
    color: 0x1e2738,
    roughness: 0.25,
    metalness: 0.65,
  });
  const lid = new THREE.Mesh(lidGeo, lidMat);
  lid.position.y = height / 2 + 0.015;
  group.add(lid);

  // Silkscreen on the heat spreader lid
  const texture = createSilkscreenTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, w, h);

    // Precision boundary etching
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Pin-1 Corner Chamfer
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(18, 55);
    ctx.lineTo(55, 18);
    ctx.lineTo(18, 18);
    ctx.fill();

    // Part number
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('CORELAB CU-8088', 75, 60);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '16px monospace';
    ctx.fillText('MICRO-SEQUENCER CONTROLLER', 75, 88);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('128 x 24-BIT HORIZONTAL PLA MICROCODE', 75, 114);

    // Central PLA Matrix graphic
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    for (let y = 145; y <= 275; y += 20) {
      ctx.beginPath();
      ctx.moveTo(50, y);
      ctx.lineTo(w - 50, y);
      ctx.stroke();
    }
    for (let x = 70; x <= w - 70; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 140);
      ctx.lineTo(x, 280);
      ctx.stroke();
    }

    // PLA Decoder label
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('HARDWIRED DECODER & TIMING ENGINE', 60, 315);

    // T-State Sequencer Section
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('5-PHASE RING COUNTER [T-STATES]:', 60, 360);

    // T-State labels aligned with the 5 physical LEDs
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('T0     T1     T2     T3     T4', 75, 420);

    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText('FETCH  FETCH  DEC/EX EXEC   WB', 72, 445);

    ctx.fillStyle = '#475569';
    ctx.font = '12px monospace';
    ctx.fillText('CQFP-44 PACKAGE  •  TAIWAN BATCH 8442-A', 90, 485);
  });

  const plateGeo = new THREE.PlaneGeometry(size - 0.55, size - 0.55);
  const plateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.28, metalness: 0.35 });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = height / 2 + 0.035;
  group.add(plate);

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

  // 5 T-State Ring Counter SMD LEDs in a sleek horizontal status bar
  const tStates = ['T0', 'T1', 'T2', 'T3', 'T4'];
  const curTState = snapshot.microStep?.tState || 'T0';

  tStates.forEach((t, idx) => {
    const x = -0.76 + idx * 0.38;
    const z = 0.28;
    const isStepActive = curTState === t;

    // SMD LED Package Bezel
    const bezelGeo = new THREE.BoxGeometry(0.12, 0.04, 0.12);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.set(x, height / 2 + 0.045, z);
    group.add(bezel);

    // Glowing LED Lens
    const ledGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.02, 16);
    const ledMat = new THREE.MeshStandardMaterial({
      color: isStepActive ? 0x34d399 : 0x223040,
      emissive: isStepActive ? 0x10b981 : 0x000000,
      emissiveIntensity: isStepActive ? 1.2 : 0.0,
      roughness: 0.2,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(x, height / 2 + 0.06, z);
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
  const busLen = 4.4;
  const busWid = 1.9;
  const busThk = 0.12;

  // Multi-Layer FR-4 PCB Body
  const pcbGeo = new THREE.BoxGeometry(busLen, busThk, busWid);
  const pcb = new THREE.Mesh(pcbGeo, MAT_PCB_GREEN);
  group.add(pcb);

  if (isSimActive) {
    addActiveGlow(group, busLen, busWid, busThk, 0x34d399);
  }

  // Gold ENIG Edge-Card Finger Connectors at both ends
  const edgeFingerCount = 14;
  const fingerPitch = (busWid - 0.3) / (edgeFingerCount - 1);
  for (let i = 0; i < edgeFingerCount; i++) {
    const zPos = -busWid / 2 + 0.15 + i * fingerPitch;

    // West Edge Fingers
    const westFinger = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.08), MAT_GOLD_METAL);
    westFinger.position.set(-busLen / 2 + 0.12, busThk / 2 + 0.008, zPos);
    group.add(westFinger);

    // East Edge Fingers
    const eastFinger = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.08), MAT_GOLD_METAL);
    eastFinger.position.set(busLen / 2 - 0.12, busThk / 2 + 0.008, zPos);
    group.add(eastFinger);
  }

  // Silkscreen PCB Top Layer with Microstrip Traces, Ground Pour, & Engineering Labels
  const texture = createSilkscreenTexture(1024, 512, (ctx, w, h) => {
    // Solder mask base
    ctx.fillStyle = '#063a2a';
    ctx.fillRect(0, 0, w, h);

    // Ground plane hatch texture
    ctx.strokeStyle = 'rgba(6, 78, 59, 0.6)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Border
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 16, w - 60, h - 32);

    // Bus Title
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('CORELAB-8 HIGH-SPEED 8-BIT INTERNAL SYSTEM BUS', 50, 48);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = '14px monospace';
    ctx.fillText('IMPEDANCE: 50Ω CONTROLLED  •  PROPAGATION DELAY: 1.15ns  •  BUS WIDTH: 8-BIT + CTL', 50, 74);

    // 8 Golden Signal Traces (D7 down to D0)
    const traceYStart = 120;
    const traceSpacing = 36;
    for (let i = 0; i < 8; i++) {
      const y = traceYStart + i * traceSpacing;
      const bitNum = 7 - i;

      // Bit label
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(`D${bitNum}`, 50, y + 5);

      // Gold trace line
      ctx.strokeStyle = isSimActive ? '#34d399' : '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(w - 90, y);
      ctx.stroke();

      // Test point pad
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(w - 60, y, 6, 0, Math.PI * 2);
      ctx.fill();

      // Label at right
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px monospace';
      ctx.fillText(`TP${bitNum}`, w - 45, y + 4);
    }

    // Bus Transceiver Chip Labels
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('U1: 74LS244 [ALU TAP]', 180, 440);
    ctx.fillText('U2: 74LS244 [REG TAP]', 460, 440);
    ctx.fillText('U3: 74LS244 [RAM TAP]', 740, 440);

    ctx.fillStyle = '#6ee7b7';
    ctx.font = '12px monospace';
    ctx.fillText('TRI-STATE BUFFER ARRAY WITH INDEPENDENT OUTPUT ENABLE (/OE)', 50, 475);
  });

  const topPlateGeo = new THREE.PlaneGeometry(busLen - 0.05, busWid - 0.05);
  const topPlateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.28, metalness: 0.35 });
  const topPlate = new THREE.Mesh(topPlateGeo, topPlateMat);
  topPlate.rotation.x = -Math.PI / 2;
  topPlate.position.y = busThk / 2 + 0.005;
  group.add(topPlate);

  // 3 Seated 74LS244 Octal Buffer DIP Chips on the bus
  for (let i = 0; i < 3; i++) {
    const chipX = -1.35 + i * 1.35;
    const icGeo = new THREE.BoxGeometry(0.9, 0.18, 0.45);
    const icMat = new THREE.MeshStandardMaterial({ color: 0x1e2738, roughness: 0.3, metalness: 0.45 });
    const ic = new THREE.Mesh(icGeo, icMat);
    ic.position.set(chipX, busThk / 2 + 0.09, 0.45);
    group.add(ic);

    addDipPins(group, 0.9, 0.45, 6, false);
  }

  // SMT 0805 Decoupling Ceramic Capacitors along power rail
  for (let i = 0; i < 5; i++) {
    const capX = -1.8 + i * 0.9;
    const capGeo = new THREE.BoxGeometry(0.12, 0.06, 0.07);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.4, metalness: 0.2 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(capX, busThk / 2 + 0.03, -0.65);
    group.add(cap);
  }

  // Termination Pull-up Resistor Network (SIP-9 molded pack)
  const sipGeo = new THREE.BoxGeometry(0.18, 0.32, 1.3);
  const sipMat = MAT_CERAMIC_BLACK;
  const sip = new THREE.Mesh(sipGeo, sipMat);
  sip.position.set(busLen / 2 - 0.35, busThk / 2 + 0.16, 0);
  group.add(sip);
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

  // Laser silkscreen around the quartz window
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#1b2330';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Clear circular hole for the quartz window in the center
    ctx.save();
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 75, 0, Math.PI * 2);
    ctx.clip();
    ctx.clearRect(0, 0, w, h);
    ctx.restore();

    // Gold circular bezel ring around window
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 76, 0, Math.PI * 2);
    ctx.stroke();

    // Silkscreen Markings (Intel 2716 UV EPROM style)
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('INTEL D2716-1', 30, 48);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px monospace';
    ctx.fillText('2048 x 8 UV ERASABLE EPROM', 30, 72);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('CERDIP-24 GOLD', 30, 94);

    ctx.fillStyle = '#60a5fa';
    ctx.font = 'bold 15px monospace';
    ctx.fillText('PROGRAM ROM', 345, 48);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('0x00 - 0xFF (256B)', 345, 72);

    ctx.fillStyle = '#a78bfa';
    ctx.font = '12px monospace';
    ctx.fillText('ACCESS: 250ns', 345, 94);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px monospace';
    ctx.fillText('Vpp = 25V PROGRAMMING  •  QUARTZ WINDOW FOR UV ERASURE', 75, 230);
  });

  const plateGeo = new THREE.PlaneGeometry(length - 0.1, width - 0.1);
  const plateMat = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    roughness: 0.28,
    metalness: 0.45,
  });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = height / 2 + 0.005;
  group.add(plate);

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
  const length = 2.8;
  const width = 1.35;
  const height = 0.40;

  const bodyGeo = new THREE.BoxGeometry(length, height, width);
  const body = new THREE.Mesh(bodyGeo, MAT_CERAMIC_BLACK);
  group.add(body);

  addNotchAndDot(group, length, height, width);
  addDipPins(group, length, width, 8, false);

  if (isSimActive) {
    addActiveGlow(group, length, width, height, 0xa855f7);
  }

  // Realistic Silkscreen
  const texture = createSilkscreenTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#161e2a';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('74LS175 STATUS FLAGS', 30, 42);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('4-BIT QUAD D-FLIP FLOP WITH CLEAR', 30, 66);

    // Flag labels directly under the 4 LEDs
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('Z [ZERO]', 42, 195);

    ctx.fillStyle = '#fbbf24';
    ctx.fillText('C [CARRY]', 155, 195);

    ctx.fillStyle = '#38bdf8';
    ctx.fillText('N [NEG]', 285, 195);

    ctx.fillStyle = '#a855f7';
    ctx.fillText('V [OVR]', 395, 195);

    ctx.fillStyle = '#64748b';
    ctx.font = '11px monospace';
    ctx.fillText('DIP-16 PACKAGE  •  EVALUATED BY ALU ON WRITEBACK', 30, 230);
  });

  const plateGeo = new THREE.PlaneGeometry(length - 0.15, width - 0.15);
  const plateMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.3, metalness: 0.35 });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.rotation.x = -Math.PI / 2;
  plate.position.y = height / 2 + 0.005;
  group.add(plate);

  // 4 Status Flags (Z, C, N, V) LED indicators with brushed metal bezels
  const flagDefs = [
    { name: 'Z', color: 0x34d399, active: snapshot.flags.zero },
    { name: 'C', color: 0xf59e0b, active: snapshot.flags.carry },
    { name: 'N', color: 0x38bdf8, active: snapshot.flags.negative },
    { name: 'V', color: 0xa855f7, active: snapshot.flags.overflow },
  ];

  flagDefs.forEach((flg, idx) => {
    const x = -0.75 + idx * 0.50;
    const z = -0.10;

    // Bezel
    const bezelGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16);
    const bezelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.6 });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.set(x, height / 2 + 0.02, z);
    group.add(bezel);

    // Glowing Lens
    const ledGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const ledMat = new THREE.MeshStandardMaterial({
      color: flg.active ? flg.color : 0x1f2937,
      emissive: flg.active ? flg.color : 0x000000,
      emissiveIntensity: flg.active ? 1.2 : 0.0,
      roughness: 0.15,
    });
    const led = new THREE.Mesh(ledGeo, ledMat);
    led.position.set(x, height / 2 + 0.045, z);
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
