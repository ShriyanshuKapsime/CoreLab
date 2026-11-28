import React, { useState } from 'react';
import { 
  X, 
  Cpu, 
  Layers, 
  Zap, 
  Info, 
  Activity, 
  Radio, 
  CircuitBoard, 
  BookOpen, 
  Lightbulb 
} from 'lucide-react';
import { Chip3DViewer } from '../3d/Chip3DViewer';
import { InternalArchitectureView } from './InternalArchitectureView';
import { getComponentDetails } from '../../cpu/engine/componentInspectorData';
import type { ComponentId, CPUStateSnapshot } from '../../cpu/types/cpu.types';
import type { InstructionExecutionResult } from '../../cpu/types/event.types';
import type { Instruction } from '../../cpu/types/instruction.types';

export type InspectorTab = '3d' | 'internal' | 'live' | 'signals' | 'education';

interface Component3DInspectorModalProps {
  componentId: ComponentId | null;
  snapshot: CPUStateSnapshot;
  lastResult: InstructionExecutionResult | null;
  currentInstruction: Instruction | null;
  isOpen: boolean;
  onClose: () => void;
}

export const Component3DInspectorModal: React.FC<Component3DInspectorModalProps> = ({
  componentId,
  snapshot,
  lastResult,
  currentInstruction,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<InspectorTab>('3d');

  if (!isOpen || !componentId) return null;

  const details = getComponentDetails(componentId, snapshot, lastResult, currentInstruction);
  const isSimActive = snapshot.activeComponents.includes(componentId);

  // Technical physical hardware specifications (accurate, distinguishing logical CPU registers from physical chips)
  const getChipSpecs = (id: ComponentId) => {
    switch (id) {
      case 'ALU':
        return {
          icModel: 'SN74LS181-Cascaded (Dual 4-Bit)',
          family: 'Low-Power Schottky TTL (Combinational)',
          voltage: '5.0V VCC (Standard TTL)',
          propDelay: '19 ns (typ) Combinational Settle',
          pinCount: '24-Pin DIP (0.6" wide)',
          package: 'Ceramic Dual In-line Package (DIP-24)',
          gates: '150 Equivalent Gates (Dual Cascaded Core)',
          nature: 'CPU Combinational Arithmetic/Logic Slice',
        };
      case 'INSTRUCTION_MEMORY':
        return {
          icModel: 'Intel D2716 / 2732 Series EPROM',
          family: 'UV-Erasable FAMOS EPROM',
          voltage: '5.0V Read / 25V Programming',
          propDelay: '350 ns Access Time',
          pinCount: '24-Pin DIP with Quartz Crystal Window',
          package: 'Ceramic Window DIP-24',
          gates: '16,384 Memory Cells (2K × 8 Bits)',
          nature: 'Physical Dedicated Instruction Memory Subsystem',
        };
      case 'RAM':
        return {
          icModel: 'CoreLab-256 Physical Static RAM',
          family: '6T CMOS Static RAM (SRAM)',
          voltage: '5.0V Single Rail',
          propDelay: '120 ns Read/Write Access Cycle',
          pinCount: '28-Pin DIP (0.6" wide)',
          package: 'JEDEC Standard DIP-28',
          gates: '256 Addressable Bytes (2,048 6T SRAM Cells)',
          nature: 'Physical 256-Byte Data Memory Subsystem',
        };
      case 'CONTROL_UNIT':
        return {
          icModel: 'CoreLab Micro-Sequencer & PLA Matrix',
          family: 'Bipolar Microprogram Sequencer / PLA',
          voltage: '5.0V VCC',
          propDelay: '25 ns per T-State Transition',
          pinCount: '44-Pin Ceramic QFP / Flatpack',
          package: 'Quad Flat Package (QFP-44)',
          gates: '380+ Combinational Logic Gates & Ring Counter',
          nature: 'CPU Central Control Sequencer Core',
        };
      case 'ACC':
        return {
          icModel: 'IC 74LS377 Working Accumulator Latch',
          family: 'Low-Power Schottky Octal D Flip-Flop',
          voltage: '5.0V VCC',
          propDelay: '12 ns Clock-to-Q',
          pinCount: '20-Pin DIP (0.3" narrow)',
          package: 'Octal Register DIP-20',
          gates: '8 Master-Slave D Flip-Flops + Zero Detect',
          nature: 'Logical CPU Primary Working Register',
        };
      case 'R0':
      case 'R1':
      case 'R2':
      case 'R3':
        return {
          icModel: 'IC 74LS377 Multi-Register File Slice',
          family: 'Low-Power Schottky Octal D Flip-Flop',
          voltage: '5.0V VCC',
          propDelay: '12 ns Clock-to-Q',
          pinCount: '20-Pin DIP per Register',
          package: 'Multi-Register Modular Carrier',
          gates: '8 Master-Slave D Flip-Flops per Register',
          nature: 'Logical CPU General-Purpose Register File',
        };
      case 'PC':
        return {
          icModel: 'IC 74LS193 / 74LS161 Binary Counter',
          family: 'Synchronous 8-Bit Binary Counter Slice',
          voltage: '5.0V VCC',
          propDelay: '14 ns Count Propagation (25 MHz)',
          pinCount: '16-Pin DIP (0.3" narrow)',
          package: 'Dual In-line Counter Package',
          gates: '8 Counter Flip-Flops + Incrementer Adder',
          nature: 'Logical CPU Instruction Pointer Register',
        };
      case 'IR':
        return {
          icModel: 'IC 74LS374 8-Bit Instruction Latch',
          family: 'Octal D Latch with Field Partitioning',
          voltage: '5.0V VCC',
          propDelay: '15 ns Propagation Time',
          pinCount: '20-Pin DIP',
          package: 'Octal Latch DIP-20',
          gates: '8 Flip-Flops (4-Bit Opcode + 4-Bit Operand)',
          nature: 'Logical CPU Instruction Latch Register',
        };
      case 'MAR':
        return {
          icModel: 'IC 74LS374 8-Bit Address Buffer Register',
          family: 'Octal Tri-State Address Latch',
          voltage: '5.0V VCC',
          propDelay: '15 ns Output Enable Time',
          pinCount: '20-Pin DIP',
          package: 'Tristate Buffer DIP-20',
          gates: '8 D Flip-Flops with High-Drive Bus Buffers',
          nature: 'Logical CPU Memory Address Buffer Register',
        };
      case 'MDR':
        return {
          icModel: 'IC 74LS245 Octal Bus Transceiver',
          family: 'Octal 3-State Bi-Directional Transceiver',
          voltage: '5.0V VCC',
          propDelay: '9 ns Bus Propagation Delay',
          pinCount: '20-Pin DIP (0.3" narrow)',
          package: 'Bi-Directional Transceiver DIP-20',
          gates: '16 High-Current Tristate Bus Drivers',
          nature: 'Logical CPU Memory Data Buffer Transceiver',
        };
      case 'INTERNAL_BUS':
      case 'ADDRESS_BUS':
      case 'DATA_BUS':
      case 'INSTRUCTION_BUS':
      case 'CONTROL_BUS':
        return {
          icModel: 'CoreLab-8 Tri-State Parallel Copper Backplane',
          family: '8-Lane Multi-Drop Bus Matrix',
          voltage: '5.0V TTL Logic Level',
          propDelay: '< 5 ns Across On-Die Bus Traces',
          pinCount: '8 Data Lanes + Control Lines',
          package: 'Parallel Copper Backplane with Pull-Ups',
          gates: 'Tristate Gate Multiplexing Matrix',
          nature: 'Physical Central Datapath Interconnect',
        };
      default:
        return {
          icModel: 'IC 74LS74 Condition Flags Register',
          family: 'Dual D-Type Positive-Edge-Triggered',
          voltage: '5.0V VCC',
          propDelay: '15 ns Clock-to-Q',
          pinCount: '14-Pin DIP',
          package: 'Standard Logic IC',
          gates: '4 Bistable Condition Flip-Flops',
          nature: 'Logical CPU Status Flags Register',
        };
    }
  };

  const specs = getChipSpecs(componentId);

  const tabs = [
    { id: '3d' as InspectorTab, label: '3D Hardware View', icon: <BoxIcon className="w-4 h-4" /> },
    { id: 'internal' as InspectorTab, label: 'Internal Architecture', icon: <Layers className="w-4 h-4" /> },
    { id: 'live' as InspectorTab, label: 'Live Simulation State', icon: <Activity className="w-4 h-4" /> },
    { id: 'signals' as InspectorTab, label: 'Hardware Signals', icon: <Zap className="w-4 h-4" /> },
    { id: 'education' as InspectorTab, label: 'Educational Explanation', icon: <BookOpen className="w-4 h-4" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0F17]/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-5 animate-in fade-in duration-150">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div className="relative w-full max-w-5xl max-h-[94vh] bg-[#1F2937] border border-[#374151] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F9FAFB] z-10">
        {/* Top Header */}
        <div className="flex items-center justify-between px-3.5 sm:px-5 py-3 sm:py-3.5 bg-[#18202C] border-b border-[#374151] gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border shadow-sm shrink-0 ${
              isSimActive
                ? 'bg-[#064E3B] text-[#34D399] border-emerald-500/50'
                : 'bg-[#263342] text-[#38BDF8] border-[#3A4553]'
            }`}>
              <Cpu className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="font-bold text-sm sm:text-base tracking-wide text-[#F9FAFB] truncate">
                  {details.fullName} ({details.name})
                </h2>
                <span className={`text-[9px] sm:text-[10px] font-mono px-2 py-0.2 sm:py-0.5 rounded-full border font-bold uppercase shrink-0 ${
                  isSimActive
                    ? 'bg-[#064E3B] text-[#34D399] border-emerald-500/50 animate-pulse'
                    : 'bg-[#263342] text-[#9CA3AF] border-[#3A4553]'
                }`}>
                  {isSimActive ? 'ACTIVE' : 'STANDBY'}
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-[#9CA3AF] font-mono truncate">
                {specs.icModel} • {specs.nature}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onClose}
              className="p-2 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 5-Tab Navigation Bar */}
        <div className="flex items-center gap-1 px-3 sm:px-4 py-2 bg-[#141B26] border-b border-[#2D3748] overflow-x-auto select-none scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/50 shadow-sm'
                    : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#1F2937]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* ============================================================== */}
          {/* TAB 1: 3D HARDWARE VIEW */}
          {/* ============================================================== */}
          {activeTab === '3d' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column (3D Interactive Model) */}
              <div className="lg:col-span-6 space-y-4">
                <Chip3DViewer
                  componentId={componentId}
                  chipModel={specs.icModel}
                  isSimActive={isSimActive}
                  snapshot={snapshot}
                  lastResult={lastResult}
                  currentInstruction={currentInstruction}
                />

                <div className="bg-[#18202C] border border-[#374151] rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#CBD5E1] uppercase">
                    <div className="flex items-center gap-1.5">
                      <CircuitBoard className="w-4 h-4 text-[#34D399]" />
                      <span>Physical Hardware Specifications</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#9CA3AF]">
                      {specs.package}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Part Number / Core</span>
                      <span className="font-bold text-[#34D399] truncate block">{specs.icModel}</span>
                    </div>
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Logic Family</span>
                      <span className="font-bold text-[#F9FAFB] truncate block">{specs.family}</span>
                    </div>
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Operating Voltage</span>
                      <span className="font-bold text-[#FBBF24] block">{specs.voltage}</span>
                    </div>
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Propagation Delay</span>
                      <span className="font-bold text-sky-400 block">{specs.propDelay}</span>
                    </div>
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Form Factor / Pins</span>
                      <span className="font-bold text-[#CBD5E1] block">{specs.pinCount}</span>
                    </div>
                    <div className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                      <span className="text-[10px] text-[#9CA3AF] block">Equivalent Gate Density</span>
                      <span className="font-bold text-[#A855F7] block">{specs.gates}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column (Quick Technical & Functional Summary) */}
              <div className="lg:col-span-6 space-y-4">
                {/* Live Activity Snapshot */}
                <div className={`p-4 rounded-xl border transition-all ${
                  isSimActive ? 'bg-[#182622] border-emerald-500/50 shadow-sm' : 'bg-[#18202C] border-[#263342]'
                }`}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <Activity className={`w-4 h-4 ${isSimActive ? 'text-[#34D399] animate-pulse' : 'text-[#9CA3AF]'}`} />
                      <span className="font-bold text-xs uppercase tracking-wide text-[#F9FAFB]">
                        Live Hardware State
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#9CA3AF]">
                      T-State: {snapshot.microStep?.tState || 'T0'}
                    </span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {details.currentActivity.statusText}
                  </p>
                </div>

                {/* What is it summary */}
                <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8] uppercase tracking-wide">
                    <Info className="w-4 h-4" />
                    <span>Component Identity</span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {details.whatIsIt}
                  </p>
                  {details.logicalVsPhysicalNote && (
                    <div className="p-2.5 bg-[#111827] rounded-lg border border-[#263342] text-[11px] text-[#9CA3AF]">
                      <span className="font-bold text-[#34D399]">Architectural Distinction:</span> {details.logicalVsPhysicalNote}
                    </div>
                  )}
                </div>

                {/* Purpose in Datapath */}
                <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#34D399] uppercase tracking-wide">
                    <Zap className="w-4 h-4" />
                    <span>Purpose in the Datapath</span>
                  </div>
                  <p className="text-xs text-[#CBD5E1] leading-relaxed">
                    {details.purpose}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 2: INTERNAL ARCHITECTURE */}
          {/* ============================================================== */}
          {activeTab === 'internal' && (
            <InternalArchitectureView
              componentId={componentId}
              snapshot={snapshot}
              lastResult={lastResult}
              currentInstruction={currentInstruction}
            />
          )}

          {/* ============================================================== */}
          {/* TAB 3: LIVE SIMULATION STATE */}
          {/* ============================================================== */}
          {activeTab === 'live' && (
            <div className="space-y-4">
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2D3748] pb-2">
                  <div className="flex items-center gap-2">
                    <Activity className={`w-4 h-4 ${isSimActive ? 'text-[#34D399]' : 'text-[#9CA3AF]'}`} />
                    <span className="font-bold text-xs uppercase tracking-wide text-[#F9FAFB]">
                      Real-Time Simulation Telemetry
                    </span>
                  </div>
                  <div className="text-xs font-mono text-[#9CA3AF]">
                    Cycle: {snapshot.cycleCount} • Instructions: {snapshot.instructionCount} • Stage: {snapshot.stage} ({snapshot.microStep?.tState || 'T0'})
                  </div>
                </div>

                <div className="text-xs text-[#CBD5E1] leading-relaxed">
                  {details.currentActivity.statusText}
                </div>

                {/* Operands & Outputs */}
                {details.currentActivity.inputs && (
                  <div className="pt-2">
                    <div className="text-[11px] font-bold text-[#9CA3AF] uppercase mb-1.5">
                      Evaluated Operands
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                      {details.currentActivity.inputs.map((inp, idx) => (
                        <div key={idx} className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#374151] flex items-center gap-2">
                          <span className="text-[#9CA3AF]">{inp.label}:</span>
                          <span className="font-bold text-[#F9FAFB]">{String(inp.value)}</span>
                        </div>
                      ))}
                      {details.currentActivity.output !== undefined && (
                        <div className="px-3 py-1.5 rounded-lg bg-[#064E3B] border border-emerald-500/50 text-[#34D399] font-bold">
                          Result Output: {details.currentActivity.output}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Hex / Binary representations */}
                {details.currentActivity.hexValue && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div className="p-3 bg-[#111827] rounded-lg border border-[#263342] font-mono">
                      <span className="text-[10px] text-[#9CA3AF] block uppercase">Hexadecimal Representation</span>
                      <span className="text-sm font-bold text-[#38BDF8]">{details.currentActivity.hexValue}</span>
                    </div>
                    {details.currentActivity.binaryValue && (
                      <div className="p-3 bg-[#111827] rounded-lg border border-[#263342] font-mono">
                        <span className="text-[10px] text-[#9CA3AF] block uppercase">8-Bit Binary Bitfield</span>
                        <span className="text-sm font-bold text-[#34D399]">{details.currentActivity.binaryValue}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Status Flags */}
                {details.currentActivity.flags && (
                  <div className="pt-2">
                    <div className="text-[11px] font-bold text-[#9CA3AF] uppercase mb-1.5">
                      Updated Condition Flags
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                      {details.currentActivity.flags.map((flg, idx) => (
                        <div key={idx} className="p-2 bg-[#111827] rounded-lg border border-[#263342]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-[#F9FAFB]">{flg.label}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                              flg.value ? 'bg-[#064E3B] text-[#34D399]' : 'bg-[#1F2937] text-[#6B7280]'
                            }`}>
                              {flg.value ? '1' : '0'}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#9CA3AF] block">{flg.reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 4: HARDWARE SIGNALS */}
          {/* ============================================================== */}
          {activeTab === 'signals' && (
            <div className="space-y-4">
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2D3748] pb-2">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-[#FBBF24]" />
                    <span className="font-bold text-xs uppercase tracking-wide text-[#F9FAFB]">
                      Silicon Control Lines & Pinout Assertions
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-[#9CA3AF]">
                    Hardware Truth States
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  {details.hardwareSignals && details.hardwareSignals.length > 0 ? (
                    details.hardwareSignals.map((sig, idx) => (
                      <div key={idx} className="p-3 bg-[#111827] rounded-lg border border-[#263342] flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-bold text-[#38BDF8] text-sm">{sig.name}</span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            sig.state.includes('HIGH') || sig.state.includes('ACTIVE') || sig.state.includes('PULSE')
                              ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40'
                              : 'bg-[#1F2937] text-[#9CA3AF] border border-[#374151]'
                          }`}>
                            {sig.state}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{sig.description}</p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-[#111827] rounded-lg border border-[#263342] text-[#9CA3AF] col-span-2">
                      No active signals asserted for this component in standby.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* TAB 5: EDUCATIONAL EXPLANATION (THE 6 REQUIRED SECTIONS) */}
          {/* ============================================================== */}
          {activeTab === 'education' && (
            <div className="space-y-4 text-xs">
              {/* Educational Takeaway Callout */}
              {details.educationalTakeaway && (
                <div className="bg-[#064E3B]/40 border border-emerald-500/40 rounded-xl p-3.5 text-[#D1FAE5] flex items-start gap-3 shadow-xs">
                  <Lightbulb className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#34D399] block mb-1 text-sm">Key Educational Takeaway</span>
                    <p className="text-xs leading-relaxed">{details.educationalTakeaway}</p>
                  </div>
                </div>
              )}

              {/* 1. What is it? */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#38BDF8] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8]"></span>
                  <span>1. What is it?</span>
                </div>
                <p className="text-[#CBD5E1] text-xs leading-relaxed">{details.whatIsIt}</p>
                {details.logicalVsPhysicalNote && (
                  <p className="text-[11px] text-[#9CA3AF] pt-1">
                    <strong className="text-[#34D399]">Hardware classification:</strong> {details.logicalVsPhysicalNote}
                  </p>
                )}
              </div>

              {/* 2. Purpose inside the CPU */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#34D399] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#34D399]"></span>
                  <span>2. Purpose Inside the CPU</span>
                </div>
                <p className="text-[#CBD5E1] text-xs leading-relaxed">{details.purpose}</p>
              </div>

              {/* 3. How it works */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#FBBF24] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#FBBF24]"></span>
                  <span>3. How It Works Internally</span>
                </div>
                <p className="text-[#CBD5E1] text-xs leading-relaxed">{details.howItWorks}</p>
              </div>

              {/* 4. Inputs and Outputs */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 font-bold text-[#A855F7] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#A855F7]"></span>
                  <span>4. Inputs & Outputs</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                  <div className="p-3 bg-[#111827] rounded-lg border border-[#263342]">
                    <span className="text-[10px] text-[#9CA3AF] block font-bold mb-1 uppercase">Inputs Received</span>
                    <ul className="space-y-1 text-[#CBD5E1]">
                      {details.inputsAndOutputs.inputs.map((inp, idx) => (
                        <li key={idx} className="text-[11px]">• {inp}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3 bg-[#111827] rounded-lg border border-[#263342]">
                    <span className="text-[10px] text-[#9CA3AF] block font-bold mb-1 uppercase">Outputs Produced</span>
                    <ul className="space-y-1 text-[#CBD5E1]">
                      {details.inputsAndOutputs.outputs.map((out, idx) => (
                        <li key={idx} className="text-[11px]">• {out}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* 5. Role in the Datapath */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#EC4899] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#EC4899]"></span>
                  <span>5. Role in the Datapath</span>
                </div>
                <p className="text-[#CBD5E1] text-xs leading-relaxed">{details.datapathRole}</p>
              </div>

              {/* 6. Real Example from Current Instruction */}
              <div className="bg-[#18202C] border border-[#374151] rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-[#10B981] text-xs uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                  <span>6. Real Example from Currently Executing Instruction</span>
                </div>
                <div className="p-3 bg-[#111827] rounded-lg border border-[#263342] font-mono text-[11px] text-[#34D399]">
                  {details.concreteExample}
                </div>
              </div>

              {/* Related Concepts */}
              {details.relatedConcepts && details.relatedConcepts.length > 0 && (
                <div className="pt-2">
                  <div className="text-[11px] font-bold text-[#9CA3AF] uppercase mb-2">
                    Related Architecture Concepts
                  </div>
                  <div className="space-y-2">
                    {details.relatedConcepts.map((concept, idx) => (
                      <div key={idx} className="p-3 bg-[#18202C] rounded-lg border border-[#263342]">
                        <div className="font-bold text-xs text-[#F9FAFB] mb-0.5">{concept.title}</div>
                        <p className="text-[11px] text-[#9CA3AF] leading-relaxed">{concept.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Bottom Footer */}
        <div className="px-5 py-3 bg-[#18202C] border-t border-[#374151] flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="text-[11px]">
            CoreLab 3D Component Laboratory • Harvard 8-Bit Architecture
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#263342] hover:bg-[#324154] text-[#F9FAFB] rounded-lg font-medium text-xs border border-[#3A4553] cursor-pointer transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};

// Box icon fallback helper
const BoxIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
    <path d="m3.3 7 8.7 5 8.7-5" />
    <path d="M12 22V12" />
  </svg>
);
