import React, { useState } from 'react';
import { 
  Play, 
  RotateCcw, 
  AlertTriangle, 
  ArrowRight, 
  Zap, 
  Cpu
} from 'lucide-react';
import { TourReplayButton, usePageTour } from '../../onboarding';

export interface PipelineStageContent {
  instructionId: string;
  pc: number;
  raw: string;
  opcode: string;
  destReg?: string;
  srcRegs?: string[];
  isBubble?: boolean;
}

export interface PipelineRegisters {
  if_id?: { pc: number; raw: string; opcode: string };
  id_ex?: { opcode: string; destReg?: string; srcRegs?: string[]; valA?: number; valB?: number };
  ex_mem?: { opcode: string; destReg?: string; aluResult?: number };
  mem_wb?: { destReg?: string; finalValue?: number };
}

export interface PipelineProgram {
  id: string;
  title: string;
  type: string;
  description: string;
  instructions: {
    pc: number;
    raw: string;
    opcode: string;
    destReg?: string;
    srcRegs?: string[];
  }[];
}

const PIPELINE_PROGRAMS: PipelineProgram[] = [
  {
    id: 'raw-hazard',
    title: '1. RAW Data Dependency Hazard',
    type: 'Data Hazard',
    description: 'Instruction 2 (ADD) reads register R0 immediately after Instruction 1 (MOV) calculates it. Demonstrates 2 stall bubbles without forwarding, or 0 stalls with EX/MEM forwarding.',
    instructions: [
      { pc: 0, raw: 'MOV R0, 10', opcode: 'MOV', destReg: 'R0', srcRegs: [] },
      { pc: 1, raw: 'ADD R0, 5', opcode: 'ADD', destReg: 'R0', srcRegs: ['R0'] },
      { pc: 2, raw: 'STORE R0, 50', opcode: 'STORE', destReg: undefined, srcRegs: ['R0'] },
      { pc: 3, raw: 'HALT', opcode: 'HALT', destReg: undefined, srcRegs: [] },
    ],
  },
  {
    id: 'load-use',
    title: '2. Load-Use Data Hazard',
    type: 'Load-Use Stall',
    description: 'Instruction 2 reads R0 which is loaded from memory in Instruction 1. Because memory read only completes in MEM stage, even with forwarding a 1-cycle stall bubble is physically unavoidable!',
    instructions: [
      { pc: 0, raw: 'LOAD R0, [0x10]', opcode: 'LOAD', destReg: 'R0', srcRegs: [] },
      { pc: 1, raw: 'ADD R1, R0', opcode: 'ADD', destReg: 'R1', srcRegs: ['R1', 'R0'] },
      { pc: 2, raw: 'STORE R1, [0x20]', opcode: 'STORE', destReg: undefined, srcRegs: ['R1'] },
      { pc: 3, raw: 'HALT', opcode: 'HALT', destReg: undefined, srcRegs: [] },
    ],
  },
  {
    id: 'ideal-pipeline',
    title: '3. Independent Instructions (Ideal Throughput)',
    type: 'Ideal Stream',
    description: 'Instructions operate on mutually independent registers (R0, R1, R2). Zero stalls occur; 1 instruction completes on every single clock cycle (CPI = 1.0).',
    instructions: [
      { pc: 0, raw: 'MOV R0, 10', opcode: 'MOV', destReg: 'R0', srcRegs: [] },
      { pc: 1, raw: 'MOV R1, 20', opcode: 'MOV', destReg: 'R1', srcRegs: [] },
      { pc: 2, raw: 'MOV R2, 30', opcode: 'MOV', destReg: 'R2', srcRegs: [] },
      { pc: 3, raw: 'HALT', opcode: 'HALT', destReg: undefined, srcRegs: [] },
    ],
  },
];

export const PipelineLaboratory: React.FC = () => {
  usePageTour('pipeline-lab');
  const [selectedProgram, setSelectedProgram] = useState<PipelineProgram>(PIPELINE_PROGRAMS[0]);
  const [forwardingEnabled, setForwardingEnabled] = useState<boolean>(true);
  const [cycle, setCycle] = useState<number>(0);
  const [completedInsts, setCompletedInsts] = useState<number>(0);
  const [stallsCount, setStallsCount] = useState<number>(0);

  // Pipeline stage contents
  const [stageIF, setStageIF] = useState<PipelineStageContent | null>(null);
  const [stageID, setStageID] = useState<PipelineStageContent | null>(null);
  const [stageEX, setStageEX] = useState<PipelineStageContent | null>(null);
  const [stageMEM, setStageMEM] = useState<PipelineStageContent | null>(null);
  const [stageWB, setStageWB] = useState<PipelineStageContent | null>(null);

  // Active hazard state
  const [activeHazard, setActiveHazard] = useState<string | null>(null);
  const [forwardingActive, setForwardingActive] = useState<{ from: string; to: string; reg: string } | null>(null);

  const resetPipeline = () => {
    setCycle(0);
    setCompletedInsts(0);
    setStallsCount(0);
    setStageIF(null);
    setStageID(null);
    setStageEX(null);
    setStageMEM(null);
    setStageWB(null);
    setActiveHazard(null);
    setForwardingActive(null);
  };

  const handleSelectProgram = (prog: PipelineProgram) => {
    setSelectedProgram(prog);
    resetPipeline();
  };

  // Clock Cycle Advance Logic (Real Pipeline Model)
  const stepClockCycle = () => {
    // 1. WB stage retires
    if (stageMEM && !stageMEM.isBubble) {
      setCompletedInsts(prev => prev + 1);
    }
    const nextWB = stageMEM ? { ...stageMEM } : null;

    // 2. Check for hazards in ID stage
    let isStallNeeded = false;
    let hazardMessage: string | null = null;
    let forwardingEvent: { from: string; to: string; reg: string } | null = null;

    if (stageID && !stageID.isBubble && stageID.srcRegs && stageID.srcRegs.length > 0) {
      const srcRegs = stageID.srcRegs;

      // Check EX stage dependency (Distance 1)
      if (stageEX && !stageEX.isBubble && stageEX.destReg && srcRegs.includes(stageEX.destReg)) {
        if (stageEX.opcode === 'LOAD') {
          // Load-Use hazard: unavoidable 1 stall even with forwarding!
          isStallNeeded = true;
          hazardMessage = `Load-Use Data Hazard detected! '${stageID.raw}' needs '${stageEX.destReg}' loaded by '${stageEX.raw}'. Must insert 1 stall bubble.`;
        } else if (!forwardingEnabled) {
          isStallNeeded = true;
          hazardMessage = `RAW Hazard detected! '${stageID.raw}' reads '${stageEX.destReg}' from '${stageEX.raw}'. Forwarding OFF requires 2 stall bubbles.`;
        } else {
          // Forwarding resolves EX hazard
          forwardingEvent = { from: 'EX/MEM Latch', to: 'ALU Input A/B', reg: stageEX.destReg };
        }
      }

      // Check MEM stage dependency (Distance 2)
      if (!isStallNeeded && stageMEM && !stageMEM.isBubble && stageMEM.destReg && srcRegs.includes(stageMEM.destReg)) {
        if (!forwardingEnabled) {
          isStallNeeded = true;
          hazardMessage = `RAW Hazard detected! '${stageID.raw}' reads '${stageMEM.destReg}' from '${stageMEM.raw}'. Forwarding OFF requires stall.`;
        } else {
          // Forwarding resolves MEM hazard
          forwardingEvent = { from: 'MEM/WB Latch', to: 'ALU Input A/B', reg: stageMEM.destReg };
        }
      }
    }

    setActiveHazard(hazardMessage);
    setForwardingActive(forwardingEvent);

    if (isStallNeeded) {
      // STALL:
      // Insert bubble into EX stage
      // ID and IF stay unchanged!
      setStallsCount(prev => prev + 1);
      setStageWB(nextWB);
      setStageMEM(stageEX ? { ...stageEX } : null);
      setStageEX({
        instructionId: `bubble_${cycle}`,
        pc: -1,
        raw: 'NOP [STALL BUBBLE]',
        opcode: 'NOP',
        isBubble: true,
      });
      // stageID and stageIF remain stalled in place!
      setCycle(prev => prev + 1);
      return;
    }

    // Normal progression without stall:
    setStageWB(nextWB);
    setStageMEM(stageEX ? { ...stageEX } : null);
    setStageEX(stageID ? { ...stageID } : null);
    setStageID(stageIF ? { ...stageIF } : null);

    // Fetch next instruction
    // Find next un-fetched instruction
    const currentPC = stageIF ? stageIF.pc + 1 : 0;
    if (currentPC < selectedProgram.instructions.length) {
      const nextInst = selectedProgram.instructions[currentPC];
      setStageIF({
        instructionId: `inst_${nextInst.pc}`,
        pc: nextInst.pc,
        raw: nextInst.raw,
        opcode: nextInst.opcode,
        destReg: nextInst.destReg,
        srcRegs: nextInst.srcRegs,
        isBubble: false,
      });
    } else {
      setStageIF(null);
    }

    setCycle(prev => prev + 1);
  };

  const stages = [
    { id: 'IF', name: '1. Instruction Fetch (IF)', content: stageIF, desc: 'Fetch byte from Program ROM' },
    { id: 'ID', name: '2. Instruction Decode (ID)', content: stageID, desc: 'Decode opcode & read register file' },
    { id: 'EX', name: '3. Execute (EX)', content: stageEX, desc: 'ALU compute / address calculation' },
    { id: 'MEM', name: '4. Memory Access (MEM)', content: stageMEM, desc: 'Data RAM Read (LOAD) or Write (STORE)' },
    { id: 'WB', name: '5. Write-Back (WB)', content: stageWB, desc: 'Write final outcome into destination register' },
  ];

  return (
    <div className="space-y-4">
      {/* Top Laboratory Header & Program Selector */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded-md bg-[#263342] border border-[#3A4553]">
              <Cpu className="w-4 h-4 text-[#34D399]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
                  5-Stage Pipelining Laboratory (IF → ID → EX → MEM → WB)
                </span>
                <TourReplayButton tourId="pipeline-lab" label="Pipeline Tour" />
              </div>
              <p className="text-[10px] text-[#9CA3AF]">
                Observe instruction overlap, RAW data hazards, stall bubbles, and forwarding bypass paths.
              </p>
            </div>
          </div>

          {/* Controls: Forwarding Toggle & Stepping */}
          <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
            {/* Forwarding Switch */}
            <button
              onClick={() => {
                setForwardingEnabled(!forwardingEnabled);
                resetPipeline();
              }}
              data-tour="pipeline-forwarding"
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                forwardingEnabled
                  ? 'bg-[#064E3B] text-[#34D399] border-emerald-500/50 shadow-sm'
                  : 'bg-rose-950/60 text-rose-300 border-rose-800'
              }`}
              title="Toggle ALU Data Forwarding Bypass Paths"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Forwarding: {forwardingEnabled ? 'ON' : 'OFF'}</span>
            </button>

            {/* Step Clock Cycle */}
            <button
              onClick={stepClockCycle}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] border border-emerald-500/50 rounded-lg text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Step Clock Pulse</span>
            </button>

            {/* Reset */}
            <button
              onClick={() => resetPipeline()}
              className="p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg border border-[#374151] transition-colors cursor-pointer shrink-0"
              title="Reset Pipeline"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Predefined Hazard Programs Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2" data-tour="pipeline-hazards">
          {PIPELINE_PROGRAMS.map((prog) => (
            <button
              key={prog.id}
              onClick={() => handleSelectProgram(prog)}
              className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                selectedProgram.id === prog.id
                  ? 'bg-[#182622] border-emerald-500/60 shadow-sm'
                  : 'bg-[#18202C] border-[#263342] hover:border-[#3A4553]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <span className="font-bold text-xs text-[#F9FAFB]">{prog.title}</span>
                  <span className="text-[10px] px-1 rounded bg-[#263342] text-[#9CA3AF]">
                    {prog.type}
                  </span>
                </div>
                <p className="text-[10px] text-[#9CA3AF] line-clamp-2">{prog.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Active Hazard & Forwarding Notification Banners */}
      <div data-tour="pipeline-stalls" className="space-y-2">
        {activeHazard && (
          <div className="flex items-center gap-2 px-3 py-2 bg-amber-950/80 border border-amber-700 rounded-xl text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium">{activeHazard}</span>
          </div>
        )}

        {forwardingActive && (
          <div className="flex items-center gap-2 px-3 py-2 bg-[#064E3B]/80 border border-emerald-500/60 rounded-xl text-xs text-[#34D399]">
            <Zap className="w-4 h-4 text-[#34D399] shrink-0 animate-pulse" />
            <span className="font-medium">
              Active Data Forwarding: Value of <span className="font-mono font-bold text-white">{forwardingActive.reg}</span> bypassed directly from {forwardingActive.from} to {forwardingActive.to}!
            </span>
          </div>
        )}
      </div>

      {/* 5-Stage Visual Pipeline Diagram (Horizontally scrollable on mobile, 5-col grid on desktop) */}
      <div className="sm:hidden flex items-center justify-between text-[10px] text-slate-400 font-mono px-1">
        <span>👆 Swipe horizontally to inspect 5 stages (IF → WB)</span>
      </div>
      <div className="flex sm:grid sm:grid-cols-5 gap-2.5 overflow-x-auto pb-2 scrollbar-thin snap-x" data-tour="pipeline-stages">
        {stages.map((st, idx) => {
          const isBubble = st.content?.isBubble;
          const hasInst = st.content !== null;

          let bg = 'bg-[#1F2937] border-[#374151]';
          let badgeBg = 'bg-[#263342] text-[#9CA3AF]';

          if (isBubble) {
            bg = 'bg-rose-950/40 border-rose-700/60';
            badgeBg = 'bg-rose-900 text-rose-300';
          } else if (hasInst) {
            bg = 'bg-[#182622] border-emerald-500/50 shadow-sm';
            badgeBg = 'bg-[#064E3B] text-[#34D399]';
          }

          return (
            <div 
              key={st.id} 
              className={`p-3 rounded-xl border flex flex-col justify-between min-h-[160px] min-w-[210px] xs:min-w-[230px] sm:min-w-0 snap-center shrink-0 sm:shrink ${bg}`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-xs font-bold text-[#F9FAFB]">{st.name}</span>
                  <span className={`px-1.5 py-0.2 rounded font-mono text-[10px] font-bold ${badgeBg}`}>
                    {st.id}
                  </span>
                </div>
                <p className="text-[10px] text-[#9CA3AF] leading-tight mb-3">{st.desc}</p>

                {/* Instruction Inside Stage */}
                {hasInst ? (
                  <div className={`p-2 rounded-lg border font-mono text-xs ${
                    isBubble
                      ? 'bg-rose-900/40 border-rose-700 text-rose-200 text-center font-bold'
                      : 'bg-[#111827] border-[#374151] text-[#34D399]'
                  }`}>
                    <div className="text-[10px] text-[#9CA3AF] mb-0.5">
                      {isBubble ? 'STALL' : `PC: 0x${st.content!.pc.toString(16).padStart(2, '0')}`}
                    </div>
                    <div className="font-bold truncate">{st.content!.raw}</div>
                  </div>
                ) : (
                  <div className="py-4 text-center text-xs font-mono text-[#6B7280] border border-dashed border-[#374151] rounded-lg">
                    IDLE (No Op)
                  </div>
                )}
              </div>

              {/* Latch Connection Arrow */}
              {idx < stages.length - 1 && (
                <div className="flex justify-end mt-2 text-[#6B7280]">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pipeline Telemetry Bar */}
      <div className="p-3 bg-[#1B2431] border border-[#374151] rounded-xl flex flex-wrap items-center justify-between text-xs font-mono gap-3" data-tour="pipeline-metrics">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-[#9CA3AF]">Clock Cycle:</span>{' '}
            <span className="font-bold text-[#F9FAFB]">{cycle}</span>
          </div>
          <div>
            <span className="text-[#9CA3AF]">Instructions Retired:</span>{' '}
            <span className="font-bold text-[#34D399]">{completedInsts}</span>
          </div>
          <div>
            <span className="text-[#9CA3AF]">Stalls Inserted:</span>{' '}
            <span className={`font-bold ${stallsCount > 0 ? 'text-amber-400' : 'text-[#9CA3AF]'}`}>
              {stallsCount}
            </span>
          </div>
        </div>

        <div className="text-[11px] text-[#9CA3AF]">
          Effective Pipeline CPI:{' '}
          <span className="font-bold text-white">
            {completedInsts > 0 ? (cycle / completedInsts).toFixed(2) : '1.00'}
          </span>
        </div>
      </div>
    </div>
  );
};
