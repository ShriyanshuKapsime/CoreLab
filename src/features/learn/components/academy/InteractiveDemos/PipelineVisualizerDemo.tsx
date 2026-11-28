import React, { useState } from 'react';

export const PipelineVisualizerDemo: React.FC = () => {
  const [clockCycle, setClockCycle] = useState<number>(5);
  const [forwardingEnabled, setForwardingEnabled] = useState<boolean>(true);

  // 4 Instructions:
  // I1: ADD R1, R2, R3 (writes R1 in WB)
  // I2: SUB R4, R1, R5 (reads R1 in EX or ID) - RAW dependency!
  // I3: AND R6, R1, R7
  // I4: OR  R8, R9, R10

  const instructions = [
    { id: 1, text: 'I1: ADD R1, R2, R3', writes: 'R1' },
    { id: 2, text: 'I2: SUB R4, R1, R5', reads: 'R1', hasHazard: true },
    { id: 3, text: 'I3: AND R6, R1, R7', reads: 'R1' },
    { id: 4, text: 'I4: OR  R8, R9, R10' }
  ];

  const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];

  // Calculate stage for instruction at clockCycle
  // With forwarding enabled: no stalls
  // Without forwarding: I2 must stall 2 cycles until I1 completes WB!
  const getStageAtCycle = (instIdx: number, cc: number): string | null => {
    let startCC = instIdx + 1;

    if (!forwardingEnabled && instIdx === 1) {
      // I2 stalls at ID during CC3 and CC4, moves to EX at CC5
      if (cc < 2) return null;
      if (cc === 2) return 'IF';
      if (cc === 3) return 'STALL (ID)';
      if (cc === 4) return 'STALL (ID)';
      if (cc === 5) return 'EX';
      if (cc === 6) return 'MEM';
      if (cc === 7) return 'WB';
      return 'DONE';
    }

    if (!forwardingEnabled && instIdx >= 2) {
      startCC = instIdx + 1 + 2; // delayed by 2 bubbles
    }

    const stageIdx = cc - startCC;
    if (stageIdx < 0) return null;
    if (stageIdx >= stages.length) return 'DONE';
    return stages[stageIdx];
  };

  return (
    <div className="bg-[#0F172A] border border-[#1F2937] rounded-xl p-5 my-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE 5-STAGE RISC PIPELINE SIMULATOR
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Step through clock cycles and toggle hardware data forwarding to observe RAW hazard stalls and bubbles.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setClockCycle((prev) => Math.max(1, prev - 1))}
            disabled={clockCycle <= 1}
            className="px-2.5 py-1 text-xs rounded bg-[#1E293B] text-slate-300 hover:bg-[#334155] disabled:opacity-40"
          >
            ◀ Prev Cycle
          </button>
          <span className="px-3 py-1 text-xs font-mono font-bold rounded bg-sky-950 border border-sky-500/60 text-sky-300">
            Cycle {clockCycle}
          </span>
          <button
            onClick={() => setClockCycle((prev) => Math.min(9, prev + 1))}
            disabled={clockCycle >= 9}
            className="px-2.5 py-1 text-xs rounded bg-[#1E293B] text-slate-300 hover:bg-[#334155] disabled:opacity-40"
          >
            Next Cycle ▶
          </button>
          <button
            onClick={() => setClockCycle(1)}
            className="px-2 py-1 text-xs rounded bg-[#1E293B] text-slate-400 hover:text-white"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Forwarding Toggle Switch */}
      <div className="flex items-center justify-between bg-[#1E293B]/60 p-3 rounded-lg border border-[#334155] mb-4">
        <div>
          <span className="text-xs font-bold text-white">Hardware Data Forwarding (Bypassing)</span>
          <p className="text-[11px] text-slate-400">
            Routes ALU result directly from EX/MEM to EX stage without waiting for Write-Back.
          </p>
        </div>
        <button
          onClick={() => setForwardingEnabled(!forwardingEnabled)}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
            forwardingEnabled
              ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950'
              : 'bg-rose-950 border border-rose-500 text-rose-300'
          }`}
        >
          {forwardingEnabled ? 'FORWARDING: ON (Ideal)' : 'FORWARDING: OFF (Stalls)'}
        </button>
      </div>

      {/* Pipeline Status Matrix */}
      <div className="space-y-2 mb-4">
        {instructions.map((inst, idx) => {
          const currentStage = getStageAtCycle(idx, clockCycle);
          const isStall = currentStage?.includes('STALL');

          return (
            <div
              key={inst.id}
              className={`p-3 rounded-lg border transition-all flex flex-wrap items-center justify-between gap-2 ${
                currentStage && currentStage !== 'DONE'
                  ? isStall
                    ? 'bg-rose-950/40 border-rose-500/60'
                    : 'bg-[#1E293B] border-sky-500/50'
                  : 'bg-[#0B0F19] border-[#1E293B] opacity-60'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-white">{inst.text}</span>
                {inst.hasHazard && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-950 border border-amber-600 text-amber-300">
                    RAW Hazard on R1
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 font-mono text-xs">
                <span className="text-slate-400 text-[10px]">Active Stage:</span>
                <span
                  className={`px-2.5 py-1 rounded font-bold ${
                    isStall
                      ? 'bg-rose-500 text-slate-950 animate-pulse'
                      : currentStage === 'DONE'
                      ? 'bg-emerald-950 text-emerald-400'
                      : currentStage
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  {currentStage || 'Waiting to Fetch'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pedagogical Commentary */}
      <div className="text-[11px] text-slate-300 bg-[#1E293B]/40 p-3 rounded-lg border border-[#1E293B]">
        {forwardingEnabled ? (
          <div>
            <strong className="text-emerald-400 font-mono">[FORWARDING ACTIVE] </strong>
            During Cycle 4, I2 (SUB) needs R1. The Forwarding Unit detects that I1's newly calculated R1 is in the
            EX/MEM pipeline register and routes it directly to the ALU Input multiplexer! Zero stall cycles required.
          </div>
        ) : (
          <div>
            <strong className="text-rose-400 font-mono">[NO FORWARDING / STALL] </strong>
            I1 does not commit R1 into the register file until the WB stage (Cycle 5). Therefore, the Hazard Detection
            Unit freezes I2 in the Decode stage during Cycles 3 and 4, injecting 2 NOP bubbles into the pipeline!
          </div>
        )}
      </div>
    </div>
  );
};
