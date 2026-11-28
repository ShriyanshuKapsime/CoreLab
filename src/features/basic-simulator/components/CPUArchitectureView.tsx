import React, { useState, useEffect } from 'react';
import { 
  Maximize2,
  RotateCw, 
  Minimize2, 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Cpu 
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import type { ExecutionMode, MemoryAccessEvent } from '../../../store/simulatorStore';
import type { ComponentId, CPUStateSnapshot } from '../../../cpu/types/cpu.types';
import type { InstructionExecutionResult } from '../../../cpu/types/event.types';
import type { Instruction } from '../../../cpu/types/instruction.types';
import { Component3DInspectorModal } from '../../../components/modals/Component3DInspectorModal';

export interface CustomDatapathStore {
  snapshot: CPUStateSnapshot;
  selectedComponent: ComponentId | null;
  setSelectedComponent: (comp: ComponentId | null) => void;
  currentInstruction: Instruction | null;
  lastResult: InstructionExecutionResult | null;
  clockPulse: boolean;
  lastMemoryAccess: MemoryAccessEvent | null;
  stepInstruction: () => boolean;
  stepMicro: () => boolean;
  toggleAutoplay: () => void;
  isPlaying: boolean;
  resetSimulation: () => void;
  executionMode: ExecutionMode;
  experimentTitle?: string;
}

export interface CPUArchitectureViewProps {
  customStore?: CustomDatapathStore;
}

export const CPUArchitectureView: React.FC<CPUArchitectureViewProps> = ({ customStore }) => {
  const basicStore = useSimulatorStore();

  const {
    snapshot,
    selectedComponent,
    setSelectedComponent,
    currentInstruction,
    lastResult,
    clockPulse,
    lastMemoryAccess,
    stepInstruction,
    stepMicro,
    toggleAutoplay,
    isPlaying,
    resetSimulation,
    executionMode,
  } = customStore || basicStore;

  const experimentTitle = customStore?.experimentTitle || basicStore.selectedExperiment?.title;

  const [isExpanded, setIsExpanded] = useState(false);
  const [isRotatedLandscape, setIsRotatedLandscape] = useState(false);
  const [inspectingComponent, setInspectingComponent] = useState<ComponentId | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const handleComponentClick = (id: ComponentId) => {
    setSelectedComponent(id);
    setInspectingComponent(id);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isExpanded) {
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded]);

  const { registers, flags, stage, activeComponents, activeBuses } = snapshot;

  const isCompActive = (id: ComponentId) => activeComponents.includes(id) || selectedComponent === id;
  const isBusActive = (src: ComponentId, dst?: ComponentId) => {
    return activeBuses.some(b => b.source === src || (dst && b.destination === dst));
  };

  const getStroke = (id: ComponentId, defaultStroke = '#3A4553') => {
    if (selectedComponent === id) return '#38BDF8';
    if (isCompActive(id)) return '#34D399';
    return defaultStroke;
  };

  const getFill = (id: ComponentId, defaultFill = '#263342') => {
    if (selectedComponent === id) return '#1E293B';
    if (isCompActive(id)) return '#142E25';
    return defaultFill;
  };

  const stages = [
    { key: 'FETCH', label: '1. FETCH (T0)' },
    { key: 'DECODE', label: '2. DECODE (T1)' },
    { key: 'EXECUTE', label: '3. EXECUTE (T2)' },
    { key: 'MEMORY', label: '4. MEMORY (T3)' },
    { key: 'WRITE_BACK', label: '5. WRITE-BACK (T4)' },
  ];

  const currentOpcode = currentInstruction?.opcode || lastResult?.instruction.opcode || 'NOP';
  const isAluActive = isCompActive('ALU') && ['ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT'].includes(currentOpcode);
  const isDataMemActive = isCompActive('MAR') || isCompActive('MDR') || isCompActive('RAM');

  // Internal bus active value
  const internalBusTraffic = activeBuses.find(b => b.type === 'INTERNAL' || b.source === 'INTERNAL_BUS' || b.destination === 'INTERNAL_BUS');
  const busValueDisplay = internalBusTraffic?.value !== undefined ? String(internalBusTraffic.value) : null;

  // Active ALU computation calculation with strict bounds to prevent overflow
  let aluFormula = '';
  if (isAluActive) {
    if (currentOpcode === 'ADD') {
      const a = registers.R0;
      const b = registers.R1;
      const res = (a + b) & 0xff;
      aluFormula = `${a}+${b}=${res}${a + b > 255 ? ' (C=1)' : ''}`;
    } else if (currentOpcode === 'SUB') {
      const a = registers.R1;
      const b = 10;
      const res = (a - b) & 0xff;
      aluFormula = `${a}-${b}=${res}${a < b ? ' (C=1)' : ''}`;
    } else if (currentOpcode === 'INC') {
      const a = registers.R0;
      const res = (a + 1) & 0xff;
      aluFormula = `${a}+1=${res}${a === 255 ? ' (C=1,Z=1)' : ''}`;
    } else {
      aluFormula = `${currentOpcode}`;
    }
  }

  // Format clean instruction string for IR and ROM (stripping comments and long tails)
  const getCleanCode = () => {
    if (currentInstruction) {
      const ops = currentInstruction.operands.map(o => o.raw).join(', ');
      return ops ? `${currentInstruction.opcode} ${ops}` : currentInstruction.opcode;
    }
    if (lastResult) {
      const ops = lastResult.instruction.operands.map(o => o.raw).join(', ');
      return ops ? `${lastResult.instruction.opcode} ${ops}` : lastResult.instruction.opcode;
    }
    if (snapshot.irString) {
      const clean = snapshot.irString.split(';')[0].trim();
      return clean || 'NOP';
    }
    return 'NOP';
  };

  const cleanInstruction = getCleanCode();
  // Safe bounded strings for display inside boxes
  const displayRomText = cleanInstruction.length > 18 ? cleanInstruction.slice(0, 16) + '…' : cleanInstruction;
  const displayIrText = cleanInstruction.length > 14 ? cleanInstruction.slice(0, 13) + '…' : cleanInstruction;

  // Dynamically compute 4 key RAM rows to preview:
  const marAddr = registers.MAR;
  const lastAddr = lastMemoryAccess ? lastMemoryAccess.address : (marAddr !== 0x10 ? 0x10 : 0x00);
  const nonZeroAddrs = Object.keys(snapshot.memory)
    .map(Number)
    .filter(a => snapshot.memory[a] !== 0 && a !== marAddr && a !== lastAddr);
  const row1 = marAddr;
  const row2 = lastAddr !== row1 ? lastAddr : (row1 !== 0x10 ? 0x10 : 0x00);
  const row3 = nonZeroAddrs[0] !== undefined ? nonZeroAddrs[0] : (row2 !== 0x20 && row1 !== 0x20 ? 0x20 : 0x30);
  const row4 = nonZeroAddrs[1] !== undefined ? nonZeroAddrs[1] : (row3 !== 0x21 && row2 !== 0x21 && row1 !== 0x21 ? 0x21 : 0x40);
  const previewRamRows = [row1, row2, row3, row4];

  // Helper to render 8-bit binary strip
  const renderBitLeds = (val: number, x: number, y: number) => {
    const bits = Array.from({ length: 8 }, (_, i) => Boolean((val >> (7 - i)) & 1));
    return (
      <g transform={`translate(${x}, ${y})`}>
        {bits.map((b, i) => (
          <rect
            key={i}
            x={i * 7}
            y={0}
            width={5.5}
            height={5}
            rx={1}
            fill={b ? '#34D399' : '#111827'}
            stroke={b ? '#059669' : '#374151'}
            strokeWidth={0.5}
          />
        ))}
      </g>
    );
  };

  const renderDatapathSvg = (svgClassName = "w-full h-auto block select-none font-sans") => (
    <svg
      viewBox="0 0 960 480"
      preserveAspectRatio="xMidYMid meet"
      className={svgClassName}
    >
          <style>{`
            @keyframes pulseFlow {
              from { stroke-dashoffset: 24; }
              to { stroke-dashoffset: 0; }
            }
            .bus-pulse {
              stroke-dasharray: 6 3;
              animation: pulseFlow 0.8s linear infinite;
            }
          `}</style>

          <defs>
            <marker id="arr-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
            </marker>
            <marker id="arr-purple" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#C084FC" />
            </marker>
            <marker id="arr-amber" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
            </marker>
            <marker id="arr-teal" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
            </marker>

            {/* Glowing filter for active lines */}
            <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="2" floodColor="#38BDF8" floodOpacity="0.7"/>
            </filter>
            <filter id="glow-led" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#34D399" floodOpacity="0.9"/>
            </filter>
            <filter id="glow-amber" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#FBBF24" floodOpacity="0.8"/>
            </filter>
            <filter id="glow-red" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#EF4444" floodOpacity="0.8"/>
            </filter>
          </defs>

          {/* ============================================================== */}
          {/* HARVARD INSTRUCTION SUBSYSTEM (Program ROM, PC, IR) */}
          {/* ============================================================== */}
          <g>
            <rect
              x="15"
              y="15"
              width="505"
              height="80"
              rx="8"
              fill="#18202F"
              stroke="#374151"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="25" y="28" className="text-[9px] font-bold fill-[#60A5FA] uppercase tracking-widest pointer-events-none">
              Harvard Instruction Memory Subsystem (Program ROM Space)
            </text>

            {/* Program Counter (PC) */}
            <g 
              className="cursor-pointer transition-transform hover:opacity-90"
              onClick={() => handleComponentClick('PC')}
            >
              <rect
                x="25"
                y="36"
                width="115"
                height="50"
                rx="6"
                fill={getFill('PC')}
                stroke={getStroke('PC')}
                strokeWidth={isCompActive('PC') ? 2 : 1.5}
              />
              <circle cx="25" cy="61" r="3" fill="#6B7280" />
              <text x="35" y="52" className="text-[11px] font-bold fill-[#F9FAFB]">
                PC (Prog Counter)
              </text>
              <text x="35" y="72" className="text-xs font-mono font-bold fill-[#34D399]">
                0x{registers.PC.toString(16).padStart(2, '0').toUpperCase()} <span className="text-[10px] text-[#9CA3AF] font-normal">({registers.PC})</span>
              </text>
            </g>

            {/* Instruction Bus: PC -> Program ROM */}
            <path
              d="M 140 61 H 175"
              stroke={isCompActive('PC') ? '#38BDF8' : '#4B5563'}
              strokeWidth={isCompActive('PC') ? '2.5' : '1.5'}
              className={isCompActive('PC') ? 'bus-pulse' : ''}
              markerEnd="url(#arr-blue)"
              fill="none"
            />

            {/* Instruction Memory (Program ROM) */}
            <g 
              className="cursor-pointer transition-transform hover:opacity-90"
              onClick={() => handleComponentClick('INSTRUCTION_MEMORY')}
            >
              <rect
                x="175"
                y="36"
                width="155"
                height="50"
                rx="6"
                fill={getFill('INSTRUCTION_MEMORY', '#263342')}
                stroke={getStroke('INSTRUCTION_MEMORY', '#3A4553')}
                strokeWidth={isCompActive('INSTRUCTION_MEMORY') ? 2 : 1.5}
              />
              <circle cx="175" cy="61" r="3" fill="#6B7280" />
              <text x="185" y="50" className="text-[11px] font-bold fill-[#F9FAFB]">
                Instruction Memory
              </text>
              <text x="185" y="61" className="text-[8px] font-mono fill-[#9CA3AF]">
                IC 2716 EPROM (0x00-0xFF)
              </text>
              <text x="185" y="75" className="text-[10px] font-mono font-bold fill-[#38BDF8]">
                {displayRomText}
              </text>
            </g>

            {/* Instruction Bus: Program ROM -> IR */}
            <path
              d="M 330 61 H 370"
              stroke={isCompActive('INSTRUCTION_MEMORY') ? '#38BDF8' : '#4B5563'}
              strokeWidth={isCompActive('INSTRUCTION_MEMORY') ? '2.5' : '1.5'}
              className={isCompActive('INSTRUCTION_MEMORY') ? 'bus-pulse' : ''}
              markerEnd="url(#arr-blue)"
              fill="none"
            />
            <text x="350" y="52" textAnchor="middle" className="text-[7px] font-bold fill-[#9CA3AF] uppercase">
              Instr Bus
            </text>

            {/* Instruction Register (IR) */}
            <g 
              className="cursor-pointer transition-transform hover:opacity-90"
              onClick={() => handleComponentClick('IR')}
            >
              <rect
                x="370"
                y="36"
                width="140"
                height="50"
                rx="6"
                fill={getFill('IR')}
                stroke={getStroke('IR')}
                strokeWidth={isCompActive('IR') ? 2 : 1.5}
              />
              <circle cx="370" cy="61" r="3" fill="#6B7280" />
              <text x="380" y="52" className="text-[11px] font-bold fill-[#F9FAFB]">
                IR (Instr. Reg)
              </text>
              <text x="380" y="72" className="text-xs font-mono font-bold fill-[#C084FC]">
                {displayIrText}
              </text>
            </g>
          </g>

          {/* ============================================================== */}
          {/* CONTROL UNIT (Left Column) */}
          {/* ============================================================== */}
          <g 
            className="cursor-pointer transition-transform hover:opacity-90"
            onClick={() => handleComponentClick('CONTROL_UNIT')}
          >
            <rect
              x="15"
              y="115"
              width="145"
              height="245"
              rx="8"
              fill={getFill('CONTROL_UNIT', '#1F1E2E')}
              stroke={getStroke('CONTROL_UNIT', '#4C1D95')}
              strokeWidth={isCompActive('CONTROL_UNIT') ? 2.5 : 1.5}
            />
            <circle cx="87" cy="115" r="4" fill="#6B7280" />
            <text x="87" y="135" textAnchor="middle" className="text-xs font-bold fill-[#E9D5FF]">
              Control Unit (CU)
            </text>
            <text x="87" y="147" textAnchor="middle" className="text-[8px] font-mono fill-[#C084FC]">
              Micro-Sequencer
            </text>
            <line x1="25" y1="154" x2="150" y2="154" stroke="#374151" strokeWidth="1" />
            
            {/* Clock Oscillator & Crystal Icon */}
            <g transform="translate(25, 162)">
              <rect x="0" y="0" width="125" height="24" rx="4" fill="#18202F" stroke="#374151" strokeWidth="1" />
              <circle cx="12" cy="12" r="3.5" fill={clockPulse ? '#34D399' : '#6B7280'} />
              <text x="22" y="15" className="text-[8px] font-mono font-bold fill-[#C084FC]">
                CLK: {clockPulse ? 'HIGH' : 'LOW'} (1MHz)
              </text>
            </g>

            {/* Sub-components */}
            <text x="25" y="202" className="text-[9px] font-medium fill-[#D8B4FE]">
              • Opcode Decoder
            </text>
            <text x="25" y="217" className="text-[9px] font-medium fill-[#D8B4FE]">
              • Timing Generator
            </text>
            <text x="25" y="232" className="text-[9px] font-medium fill-[#D8B4FE]">
              • Bus Gating Logic
            </text>

            <rect x="25" y="244" width="125" height="22" rx="4" fill="#3B0764" />
            <text x="87" y="259" textAnchor="middle" className="text-[9px] font-mono font-bold fill-[#F3E8FF]">
              Stage: {stage}
            </text>

            <text x="25" y="284" className="text-[8px] font-semibold fill-[#9CA3AF] uppercase">
              Asserted Lines:
            </text>
            <text x="25" y="300" className="text-[9px] font-mono fill-[#34D399] font-bold">
              {currentOpcode === 'MOV' 
                ? 'REG_WR, BUS_OE' 
                : currentOpcode.startsWith('ADD') || currentOpcode === 'INC'
                ? 'ALU_OP, FLG_WR' 
                : currentOpcode === 'LOAD' 
                ? 'MAR_WR, RAM_OE' 
                : currentOpcode === 'STORE' 
                ? 'MAR_WR, RAM_WE' 
                : currentOpcode === 'HALT'
                ? 'CLK_HALT'
                : 'BUS_IDLE'}
            </text>
          </g>

          {/* IR to CU Decode Line */}
          <path
            d="M 440 86 V 102 H 87 V 115"
            stroke="#94A3B8"
            strokeWidth="1.5"
            strokeDasharray="3 3"
            markerEnd="url(#arr-purple)"
            fill="none"
          />

          {/* ============================================================== */}
          {/* CENTRAL 8-BIT INTERNAL DATA BUS */}
          {/* ============================================================== */}
          <g 
            className="cursor-pointer transition-opacity hover:opacity-90"
            onClick={() => handleComponentClick('INTERNAL_BUS')}
          >
            <rect
              x="170"
              y="158"
              width="505"
              height="18"
              rx="4"
              fill={isBusActive('INTERNAL_BUS') || activeBuses.some(b => b.type === 'INTERNAL') ? '#142E25' : '#18202F'}
              stroke={isBusActive('INTERNAL_BUS') || activeBuses.some(b => b.type === 'INTERNAL') ? '#34D399' : '#374151'}
              strokeWidth={isBusActive('INTERNAL_BUS') ? 2 : 1.5}
              className={isBusActive('INTERNAL_BUS') ? 'bus-pulse' : ''}
            />
            <text
              x="422"
              y="171"
              textAnchor="middle"
              className="text-[9px] font-bold fill-[#9CA3AF] uppercase tracking-widest pointer-events-none"
            >
              8-Bit Central Internal Data Bus [7:0]
            </text>

            {/* Live Data Badge Floating on Bus */}
            {busValueDisplay && (
              <g transform="translate(390, 136)">
                <rect x="0" y="0" width="65" height="18" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1" filter="url(#glow-led)" />
                <text x="32.5" y="12" textAnchor="middle" className="text-[9px] font-mono font-bold fill-[#34D399]">
                  D: {busValueDisplay}
                </text>
              </g>
            )}
          </g>

          {/* CU connection to Internal Bus */}
          <path
            d="M 160 167 H 170"
            stroke={isCompActive('CONTROL_UNIT') ? '#C084FC' : '#4B5563'}
            strokeWidth="2"
            fill="none"
          />

          {/* ============================================================== */}
          {/* REGISTER FILE (Center Column) */}
          {/* ============================================================== */}
          <g>
            <text x="185" y="198" className="text-[9px] font-bold fill-[#9CA3AF] uppercase tracking-wider">
              Register File (IC 74LS377)
            </text>

            {/* ACC */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('ACC')}
            >
              <rect
                x="175"
                y="206"
                width="140"
                height="42"
                rx="6"
                fill={getFill('ACC')}
                stroke={getStroke('ACC')}
                strokeWidth={isCompActive('ACC') ? 2 : 1.5}
              />
              <text x="185" y="222" className="text-[10px] font-bold fill-[#F9FAFB]">ACC</text>
              <text x="225" y="222" className="text-[11px] font-mono font-bold fill-[#34D399]">
                {registers.ACC} <span className="text-[9px] text-[#9CA3AF] font-normal">[0x{registers.ACC.toString(16).padStart(2,'0').toUpperCase()}]</span>
              </text>
              {renderBitLeds(registers.ACC, 185, 228)}
            </g>

            {/* R0 */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('R0')}
            >
              <rect
                x="175"
                y="254"
                width="140"
                height="42"
                rx="6"
                fill={getFill('R0')}
                stroke={getStroke('R0')}
                strokeWidth={isCompActive('R0') ? 2 : 1.5}
              />
              <text x="185" y="270" className="text-[10px] font-bold fill-[#F9FAFB]">R0</text>
              <text x="225" y="270" className="text-[11px] font-mono font-bold fill-[#34D399]">
                {registers.R0} <span className="text-[9px] text-[#9CA3AF] font-normal">[0x{registers.R0.toString(16).padStart(2,'0').toUpperCase()}]</span>
              </text>
              {renderBitLeds(registers.R0, 185, 276)}
            </g>

            {/* R1 */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('R1')}
            >
              <rect
                x="175"
                y="302"
                width="140"
                height="42"
                rx="6"
                fill={getFill('R1')}
                stroke={getStroke('R1')}
                strokeWidth={isCompActive('R1') ? 2 : 1.5}
              />
              <text x="185" y="318" className="text-[10px] font-bold fill-[#F9FAFB]">R1</text>
              <text x="225" y="318" className="text-[11px] font-mono font-bold fill-[#34D399]">
                {registers.R1} <span className="text-[9px] text-[#9CA3AF] font-normal">[0x{registers.R1.toString(16).padStart(2,'0').toUpperCase()}]</span>
              </text>
              {renderBitLeds(registers.R1, 185, 324)}
            </g>

            {/* R2 */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('R2')}
            >
              <rect
                x="175"
                y="350"
                width="140"
                height="42"
                rx="6"
                fill={getFill('R2')}
                stroke={getStroke('R2')}
                strokeWidth={isCompActive('R2') ? 2 : 1.5}
              />
              <text x="185" y="366" className="text-[10px] font-bold fill-[#F9FAFB]">R2</text>
              <text x="225" y="366" className="text-[11px] font-mono font-bold fill-[#34D399]">
                {registers.R2} <span className="text-[9px] text-[#9CA3AF] font-normal">[0x{registers.R2.toString(16).padStart(2,'0').toUpperCase()}]</span>
              </text>
              {renderBitLeds(registers.R2, 185, 372)}
            </g>

            {/* R3 */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('R3')}
            >
              <rect
                x="175"
                y="398"
                width="140"
                height="42"
                rx="6"
                fill={getFill('R3')}
                stroke={getStroke('R3')}
                strokeWidth={isCompActive('R3') ? 2 : 1.5}
              />
              <text x="185" y="414" className="text-[10px] font-bold fill-[#F9FAFB]">R3</text>
              <text x="225" y="414" className="text-[11px] font-mono font-bold fill-[#34D399]">
                {registers.R3} <span className="text-[9px] text-[#9CA3AF] font-normal">[0x{registers.R3.toString(16).padStart(2,'0').toUpperCase()}]</span>
              </text>
              {renderBitLeds(registers.R3, 185, 420)}
            </g>

            {/* Bus link from Registers into Central Bus */}
            <path
              d="M 245 206 V 176"
              stroke={isCompActive('R0') || isCompActive('R1') || isCompActive('ACC') ? '#34D399' : '#4B5563'}
              strokeWidth={isCompActive('R0') || isCompActive('R1') ? '2.5' : '1.5'}
              className={isCompActive('R0') || isCompActive('R1') ? 'bus-pulse' : ''}
              fill="none"
            />
          </g>

          {/* ============================================================== */}
          {/* MULTIPLEXERS (MUX A, MUX B) & ARITHMETIC LOGIC UNIT (ALU) */}
          {/* ============================================================== */}
          <g>
            {/* MUX A */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('MUX_A')}
            >
              <polygon
                points="350,196 395,196 385,214 360,214"
                fill={isAluActive ? '#1E293B' : '#18202F'}
                stroke={isAluActive ? '#38BDF8' : '#374151'}
                strokeWidth="1.5"
              />
              <text x="372" y="208" textAnchor="middle" className="text-[8px] font-bold fill-[#E2E8F0]">
                MUX A
              </text>
            </g>

            {/* MUX B */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('MUX_B')}
            >
              <polygon
                points="430,196 475,196 465,214 440,214"
                fill={isAluActive ? '#1E293B' : '#18202F'}
                stroke={isAluActive ? '#38BDF8' : '#374151'}
                strokeWidth="1.5"
              />
              <text x="452" y="208" textAnchor="middle" className="text-[8px] font-bold fill-[#E2E8F0]">
                MUX B
              </text>
            </g>

            {/* Inputs from Bus to MUX */}
            <path d="M 372 176 V 196" stroke={isAluActive ? '#38BDF8' : '#4B5563'} strokeWidth="1.5" fill="none" markerEnd="url(#arr-blue)" />
            <path d="M 452 176 V 196" stroke={isAluActive ? '#38BDF8' : '#4B5563'} strokeWidth="1.5" fill="none" markerEnd="url(#arr-blue)" />

            {/* ALU Block (IC 74LS181 V-Funnel Shape) */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('ALU')}
            >
              <polygon
                points="345,218 480,218 450,266 480,314 345,314 375,266"
                fill={getFill('ALU', isAluActive ? '#0F2B3E' : '#18202F')}
                stroke={getStroke('ALU', isAluActive ? '#38BDF8' : '#374151')}
                strokeWidth={isAluActive ? 2 : 1.5}
                filter={isAluActive ? 'url(#glow-blue)' : undefined}
              />
              <text x="412" y="244" textAnchor="middle" className="text-xs font-bold fill-[#F9FAFB]">
                ALU (74LS181)
              </text>
              <text x="412" y="260" textAnchor="middle" className="text-[10px] font-mono font-bold fill-[#38BDF8]">
                {isAluActive ? currentOpcode : 'ALU STANDBY'}
              </text>

              {/* Bounded live formula inside ALU */}
              {aluFormula && (
                <text x="412" y="278" textAnchor="middle" className="text-[8px] font-mono font-bold fill-[#34D399]">
                  {aluFormula}
                </text>
              )}

              {/* ALU Output bus looping back to Internal Bus */}
              <path
                d="M 412 314 V 328 H 332 V 176"
                stroke={isAluActive ? '#34D399' : '#374151'}
                strokeWidth={isAluActive ? '2' : '1.5'}
                className={isAluActive ? 'bus-pulse' : ''}
                fill="none"
              />
            </g>

            {/* ============================================================== */}
            {/* STATUS FLAGS WITH INSTRUMENTATION LED JEWEL LAMPS */}
            {/* ============================================================== */}
            <g>
              <rect
                x="345"
                y="346"
                width="135"
                height="84"
                rx="6"
                fill={getFill('FLAGS', '#18202F')}
                stroke={getStroke('FLAGS', '#374151')}
                strokeWidth={isCompActive('FLAGS') ? 2 : 1.5}
              />
              <text 
                x="412" 
                y="362" 
                textAnchor="middle" 
                className="text-[9px] font-bold fill-[#FCD34D] uppercase cursor-pointer"
                onClick={() => handleComponentClick('FLAGS')}
              >
                Status Flags Register
              </text>

              {/* 4 Clickable Individual Flag Lamps: Z, C, N, V */}
              <g transform="translate(352, 370)">
                {/* Z Flag (Zero) */}
                <g 
                  className="cursor-pointer"
                  onClick={() => handleComponentClick('FLAG_Z')}
                >
                  <circle cx="14" cy="14" r="10" fill={flags.zero ? '#059669' : '#1F2937'} stroke="#4B5563" strokeWidth="1" filter={flags.zero ? 'url(#glow-led)' : undefined} />
                  <text x="14" y="17" textAnchor="middle" className={`text-[9px] font-bold ${flags.zero ? 'fill-white' : 'fill-[#9CA3AF]'}`}>Z</text>
                  <text x="14" y="34" textAnchor="middle" className="text-[7px] font-mono text-[#6B7280]">{flags.zero ? '1' : '0'}</text>
                </g>

                {/* C Flag (Carry) */}
                <g 
                  className="cursor-pointer"
                  onClick={() => handleComponentClick('FLAG_C')}
                >
                  <circle cx="42" cy="14" r="10" fill={flags.carry ? '#D97706' : '#1F2937'} stroke="#4B5563" strokeWidth="1" filter={flags.carry ? 'url(#glow-amber)' : undefined} />
                  <text x="42" y="17" textAnchor="middle" className={`text-[9px] font-bold ${flags.carry ? 'fill-white' : 'fill-[#9CA3AF]'}`}>C</text>
                  <text x="42" y="34" textAnchor="middle" className="text-[7px] font-mono text-[#6B7280]">{flags.carry ? '1' : '0'}</text>
                </g>

                {/* N Flag (Negative) */}
                <g 
                  className="cursor-pointer"
                  onClick={() => handleComponentClick('FLAG_N')}
                >
                  <circle cx="70" cy="14" r="10" fill={flags.negative ? '#DC2626' : '#1F2937'} stroke="#4B5563" strokeWidth="1" filter={flags.negative ? 'url(#glow-red)' : undefined} />
                  <text x="70" y="17" textAnchor="middle" className={`text-[9px] font-bold ${flags.negative ? 'fill-white' : 'fill-[#9CA3AF]'}`}>N</text>
                  <text x="70" y="34" textAnchor="middle" className="text-[7px] font-mono text-[#6B7280]">{flags.negative ? '1' : '0'}</text>
                </g>

                {/* V Flag (Overflow) */}
                <g 
                  className="cursor-pointer"
                  onClick={() => handleComponentClick('FLAG_V')}
                >
                  <circle cx="98" cy="14" r="10" fill={flags.overflow ? '#7C3AED' : '#1F2937'} stroke="#4B5563" strokeWidth="1" />
                  <text x="98" y="17" textAnchor="middle" className={`text-[9px] font-bold ${flags.overflow ? 'fill-white' : 'fill-[#9CA3AF]'}`}>V</text>
                  <text x="98" y="34" textAnchor="middle" className="text-[7px] font-mono text-[#6B7280]">{flags.overflow ? '1' : '0'}</text>
                </g>
              </g>

              {/* ALU to Flags status line */}
              <path
                d="M 412 314 V 346"
                stroke={isAluActive ? '#F59E0B' : '#4B5563'}
                strokeWidth="1.5"
                strokeDasharray="3 2"
                markerEnd="url(#arr-amber)"
                fill="none"
              />
            </g>
          </g>

          {/* ============================================================== */}
          {/* HARVARD DATA RAM SUBSYSTEM (MAR, MDR, 256B RAM) */}
          {/* ============================================================== */}
          <g>
            <rect
              x="535"
              y="115"
              width="410"
              height="335"
              rx="8"
              fill={isDataMemActive ? '#112224' : '#18202F'}
              stroke={isDataMemActive ? '#0D9488' : '#374151'}
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="548" y="132" className="text-[9px] font-bold fill-[#2DD4BF] uppercase tracking-widest pointer-events-none">
              Harvard Data Memory Subsystem (RAM Space)
            </text>

            {/* Memory Address Register (MAR) */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('MAR')}
            >
              <rect
                x="550"
                y="152"
                width="125"
                height="54"
                rx="6"
                fill={getFill('MAR')}
                stroke={getStroke('MAR')}
                strokeWidth={isCompActive('MAR') ? 2 : 1.5}
              />
              <circle cx="550" cy="179" r="3" fill="#4B5563" />
              <text x="560" y="170" className="text-[11px] font-bold fill-[#F9FAFB]">
                MAR (Mem. Addr)
              </text>
              <text x="560" y="192" className="text-xs font-mono font-bold fill-[#F59E0B]">
                0x{registers.MAR.toString(16).padStart(2, '0').toUpperCase()} <span className="text-[10px] text-[#9CA3AF] font-normal">({registers.MAR})</span>
              </text>
            </g>

            {/* Internal bus connection to MAR */}
            <path
              d="M 612 158 V 152"
              stroke="#4B5563"
              strokeWidth="2"
              fill="none"
            />

            {/* Memory Data Register (MDR) */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('MDR')}
            >
              <rect
                x="550"
                y="238"
                width="125"
                height="54"
                rx="6"
                fill={getFill('MDR')}
                stroke={getStroke('MDR')}
                strokeWidth={isCompActive('MDR') ? 2 : 1.5}
              />
              <circle cx="550" cy="265" r="3" fill="#4B5563" />
              <text x="560" y="256" className="text-[11px] font-bold fill-[#F9FAFB]">
                MDR (Mem. Data)
              </text>
              <text x="560" y="278" className="text-xs font-mono font-bold fill-[#2DD4BF]">
                0x{registers.MDR.toString(16).padStart(2, '0').toUpperCase()} <span className="text-[10px] text-[#9CA3AF] font-normal">({registers.MDR})</span>
              </text>
            </g>

            {/* Internal bus connection to MDR */}
            <path
              d="M 612 176 V 238"
              stroke="#4B5563"
              strokeWidth="2"
              fill="none"
            />

            {/* MAIN DATA RAM MODULE */}
            <g 
              className="cursor-pointer"
              onClick={() => handleComponentClick('RAM')}
            >
              <rect
                x="750"
                y="152"
                width="180"
                height="280"
                rx="8"
                fill={getFill('RAM', '#1F2937')}
                stroke={getStroke('RAM', '#374151')}
                strokeWidth={isCompActive('RAM') ? 2.5 : 1.5}
              />
              <circle cx="840" cy="152" r="4" fill="#4B5563" />
              <text x="840" y="172" textAnchor="middle" className="text-xs font-bold fill-[#F9FAFB]">
                256-Byte Data RAM
              </text>
              <text x="840" y="186" textAnchor="middle" className="text-[8px] font-mono font-bold fill-[#2DD4BF]">
                IC 6116 SRAM (0x00-0xFF)
              </text>
              <line x1="760" y1="194" x2="920" y2="194" stroke="#374151" strokeWidth="1" />

              {/* Memory Chip Status Pins */}
              <g transform="translate(760, 200)">
                <text x="5" y="12" className="text-[8px] font-mono font-bold fill-[#9CA3AF]">CS: LOW</text>
                <text x="65" y="12" className={`text-[8px] font-mono font-bold ${snapshot.stage === 'MEMORY' ? 'fill-[#34D399]' : 'fill-[#9CA3AF]'}`}>
                  {snapshot.stage === 'MEMORY' ? (currentOpcode === 'STORE' ? 'WE: ACT' : 'OE: ACT') : 'STBY'}
                </text>
              </g>

              {/* RAM dynamic preview cells */}
              <g transform="translate(760, 218)">
                {previewRamRows.map((addr, idx) => {
                  const val = snapshot.memory[addr] ?? 0;
                  const isCurrentMar = registers.MAR === addr;
                  const isNonZero = val !== 0;
                  return (
                    <g key={addr} transform={`translate(0, ${idx * 19})`}>
                      <text x="5" y="14" className={`text-[10px] font-mono ${isCurrentMar ? 'fill-[#34D399] font-bold' : 'fill-[#9CA3AF]'}`}>
                        0x{addr.toString(16).padStart(2, '0').toUpperCase()}:
                      </text>
                      <text x="45" y="14" className={`text-[10px] font-mono font-semibold ${isCurrentMar ? 'fill-[#34D399] font-bold' : isNonZero ? 'fill-[#FCD34D]' : 'fill-[#E5E7EB]'}`}>
                        0x{val.toString(16).padStart(2, '0').toUpperCase()}
                      </text>
                      <text x="85" y="14" className="text-[9px] font-mono fill-[#6B7280]">
                        ({val})
                      </text>
                    </g>
                  );
                })}

                {/* Active MAR pointer callout */}
                <rect x="0" y="86" width="160" height="34" rx="4" fill={snapshot.stage === 'MEMORY' ? '#064E3B' : '#111827'} stroke={snapshot.stage === 'MEMORY' ? '#34D399' : '#374151'} />
                <text x="80" y="100" textAnchor="middle" className="text-[9px] fill-[#9CA3AF] font-medium">
                  Active MAR: 0x{registers.MAR.toString(16).padStart(2, '0').toUpperCase()}
                </text>
                <text x="80" y="113" textAnchor="middle" className={`text-[10px] font-mono font-bold ${snapshot.stage === 'MEMORY' ? 'fill-[#34D399]' : 'fill-[#2DD4BF]'}`}>
                  RAM[{registers.MAR}] = {snapshot.memory[registers.MAR]} (0x{snapshot.memory[registers.MAR].toString(16).padStart(2, '0').toUpperCase()})
                </text>
              </g>
            </g>

            {/* Address Bus: MAR -> RAM */}
            <path
              d="M 675 179 H 750"
              stroke={isCompActive('MAR') ? '#F59E0B' : '#4B5563'}
              strokeWidth={isCompActive('MAR') ? '2' : '1.5'}
              className={isCompActive('MAR') ? 'bus-pulse' : ''}
              markerEnd="url(#arr-amber)"
              fill="none"
            />
            <text x="712" y="170" textAnchor="middle" className="text-[8px] font-bold fill-[#F59E0B] uppercase">
              Address Bus
            </text>

            {/* Data Bus: MDR <-> RAM */}
            <path
              d="M 675 265 H 750"
              stroke={isCompActive('MDR') ? '#2DD4BF' : '#4B5563'}
              strokeWidth={isCompActive('MDR') ? '2' : '1.5'}
              className={isCompActive('MDR') ? 'bus-pulse' : ''}
              markerEnd="url(#arr-teal)"
              fill="none"
            />
            <text x="712" y="256" textAnchor="middle" className="text-[8px] font-bold fill-[#2DD4BF] uppercase">
              Data Bus
            </text>
          </g>
        </svg>
  );

  return (
    <>
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-3.5 shadow-md flex flex-col text-[#F9FAFB]" data-tour="cpu-datapath">
        {/* Top Status & Stage Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#374151]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-bold text-[#F9FAFB] tracking-wide uppercase hidden sm:inline">
              Harvard CPU Architecture &amp; Datapath
            </span>
            <span className="text-xs font-bold text-[#F9FAFB] tracking-wide uppercase sm:hidden">
              CPU Datapath
            </span>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-950/80 border border-sky-400/60 text-[11px] font-bold text-sky-200 shadow-sm shadow-sky-950/50">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
              <span className="hidden xs:inline">Click any chip to open interactive 3D model</span><span className="xs:hidden">Click chip for 3D model</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-sky-900/90 text-sky-200 font-mono border border-sky-700/60 font-bold uppercase">
                3D Lab
              </span>
            </div>
          </div>

          {/* Machine Cycle Stages Pills & Expand Button */}
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 overflow-x-auto max-w-full scrollbar-none py-0.5">
              {stages.map((st) => {
                const isActive = stage === st.key;
                return (
                  <span
                    key={st.key}
                    className={`text-[9px] font-bold px-2 py-0.5 rounded transition-all ${
                      isActive
                        ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/50 shadow-sm scale-105 inline-block'
                        : 'hidden sm:inline-block bg-[#18202F] text-[#6B7280] border border-[#374151]'
                    }`}
                  >
                    {st.label}
                  </span>
                );
              })}
            </div>

            <button
              onClick={() => setIsExpanded(true)}
              title="Expand Datapath into Fullscreen Landscape Lab"
              className="px-2 py-1 rounded-lg text-slate-100 bg-[#064E3B] hover:bg-emerald-800 border border-emerald-500/50 transition-colors cursor-pointer ml-1 flex items-center gap-1 text-[10px] font-bold shadow-sm"
            >
              <Maximize2 className="w-3.5 h-3.5 text-[#34D399]" />
              <span className="sm:hidden">Landscape Lab</span>
              <span className="hidden sm:inline">Expand Lab</span>
            </button>
          </div>
        </div>

        {/* Primary Hardware SVG Schematic: 100% responsive dedicated scrollable/zoomable area */}
        <div 
          className="w-full pt-2 overflow-x-auto min-w-0 select-none pb-1 scrollbar-thin rounded-lg touch-pan-x"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          <div 
            style={{ minWidth: `${Math.round(580 * zoomLevel)}px` }}
            className="sm:min-w-0 w-full transition-[min-width] duration-150"
          >
            {renderDatapathSvg()}
          </div>
        </div>

        {/* Mobile Diagram Toolbar (Zoom + Landscape Lab) */}
        <div className="sm:hidden flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1.5 px-1 border-t border-[#374151]/50 mt-1">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Zoom:</span>
            <button 
              onClick={() => setZoomLevel(prev => Math.max(0.85, Number((prev - 0.2).toFixed(2))))} 
              className="w-5 h-5 flex items-center justify-center rounded bg-[#263342] border border-[#3A4553] text-[#F9FAFB] active:bg-[#344252] cursor-pointer"
              title="Zoom out schematic"
            >
              -
            </button>
            <span className="font-mono text-emerald-400 min-w-[34px] text-center">{Math.round(zoomLevel * 100)}%</span>
            <button 
              onClick={() => setZoomLevel(prev => Math.min(1.8, Number((prev + 0.2).toFixed(2))))} 
              className="w-5 h-5 flex items-center justify-center rounded bg-[#263342] border border-[#3A4553] text-[#F9FAFB] active:bg-[#344252] cursor-pointer"
              title="Zoom in schematic"
            >
              +
            </button>
            {zoomLevel !== 1 && (
              <button 
                onClick={() => setZoomLevel(1)} 
                className="px-1 py-0.5 text-[9px] text-[#9CA3AF] hover:text-white underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
          <button 
            onClick={() => setIsExpanded(true)} 
            className="text-[#34D399] font-bold flex items-center gap-1 cursor-pointer hover:underline"
          >
            <span>Landscape Lab →</span>
          </button>
        </div>
      </div>

      {/* Fullscreen Expanded Overlay Modal */}
      {isExpanded && (
        <div className="fixed inset-0 z-50 bg-[#111827]/98 backdrop-blur-md flex flex-col p-3 sm:p-5 overflow-hidden animate-in fade-in duration-150">
          {/* Top Fullscreen Header with Integrated Execution Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2.5 border-b border-[#374151] shrink-0">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#34D399]" />
                <span className="font-bold text-sm tracking-wide text-[#F9FAFB] uppercase">
                  Harvard CPU Datapath Lab (Expanded View)
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-[#34D399] bg-[#064E3B] px-2.5 py-0.5 rounded border border-emerald-500/40">
                {experimentTitle || 'Harvard CPU Architecture'}
              </span>
              <div className="hidden lg:flex items-center gap-1">
                {stages.map((st) => (
                  <span
                    key={st.key}
                    className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                      stage === st.key
                        ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/50'
                        : 'bg-[#18202F] text-[#6B7280] border border-[#374151]'
                    }`}
                  >
                    {st.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Control Buttons right inside Fullscreen */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <button
                onClick={() => setIsRotatedLandscape(!isRotatedLandscape)}
                className="md:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#18202F] hover:bg-[#263342] text-sky-300 border border-sky-500/40 cursor-pointer"
                title="Toggle Landscape / Portrait orientation"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{isRotatedLandscape ? 'Portrait' : 'Landscape'}</span>
              </button>
              <button
                onClick={() => {
                  if (executionMode === 'micro') stepMicro();
                  else stepInstruction();
                }}
                disabled={snapshot.isHalted}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] border border-emerald-500/50 shadow-sm cursor-pointer transition-all"
              >
                {executionMode === 'micro' ? (
                  <>
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Step T-State {snapshot.microStep ? `(${snapshot.microStep.tState})` : ''}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    <span>Step Instruction</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <button
                onClick={toggleAutoplay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2A3441] hover:bg-[#344252] text-[#F9FAFB] border border-[#3A4553] cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause' : 'Autoplay'}</span>
              </button>

              <button
                onClick={resetSimulation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2A3441] hover:bg-[#344252] text-[#D1D5DB] border border-[#3A4553] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>

              <button
                onClick={() => setIsExpanded(false)}
                title="Exit Fullscreen (Esc)"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2A3441] hover:bg-[#344252] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#374151] cursor-pointer text-xs font-semibold"
              >
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* Fullscreen Datapath Diagram Container */}
          <div className="flex-1 min-h-0 w-full flex items-center justify-center p-1 sm:p-3 overflow-hidden">
            <div className={`w-full h-full max-w-6xl flex items-center justify-center min-h-0 transition-transform duration-300 ${
              isRotatedLandscape ? 'rotate-90 scale-[1.32] xs:scale-[1.4] sm:scale-100 sm:rotate-0' : ''
            }`}>
              {renderDatapathSvg("w-full h-full max-h-full max-w-full block select-none font-sans")}
            </div>
          </div>

          {/* Bottom Telemetry Bar */}
          <div className="pt-2 border-t border-[#374151] flex items-center justify-between text-xs text-[#9CA3AF] shrink-0">
            <div className="flex items-center gap-2 text-sky-300 font-semibold text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
              <span>Click any register, bus, ALU, or RAM chip to open its interactive 3D hardware model.</span>
            </div>
            <div className="font-mono text-[#F9FAFB]">
              PC: 0x{registers.PC.toString(16).padStart(2, '0').toUpperCase()} • Cycles: {snapshot.cycleCount} • Instructions: {snapshot.instructionCount} • Stage: {snapshot.stage}
            </div>
          </div>
        </div>
      )}

      {/* Interactive 3D Hardware Component Inspector Modal */}
      <Component3DInspectorModal
        isOpen={inspectingComponent !== null}
        onClose={() => setInspectingComponent(null)}
        componentId={inspectingComponent}
        snapshot={snapshot}
        lastResult={lastResult}
        currentInstruction={currentInstruction}
      />
    </>
  );
};
