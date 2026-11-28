import React from 'react';
import { History, Eye, ArrowRight } from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import type { RegisterName } from '../../../cpu/types/cpu.types';

export const ExecutionHistoryPanel: React.FC = () => {
  const { 
    cpuEngine, 
    inspectedSnapshot, 
    setInspectedSnapshot, 
    clearInspectedSnapshot 
  } = useSimulatorStore();

  const historyEntries = (cpuEngine as any).history?.getAll() || [];

  if (historyEntries.length === 0) {
    return (
      <div className="bg-[#1F2937] rounded-xl text-center py-10 px-4 text-[#F9FAFB]">
        <History className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
        <h4 className="text-xs font-semibold text-[#D1D5DB]">Execution History Log is Empty</h4>
        <p className="text-[11px] text-[#9CA3AF] mt-1 max-w-xs mx-auto">
          Execute instructions using Next Step or Autoplay to record execution snapshots and inspect state diffs.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-[#1F2937] text-[#F9FAFB] rounded-xl flex flex-col h-full">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#374151] mb-2.5">
        <div>
          <h4 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
            Execution History Snapshots ({historyEntries.length})
          </h4>
          <span className="text-[10px] text-[#9CA3AF]">Click any step to inspect past CPU state</span>
        </div>

        {inspectedSnapshot && (
          <button
            onClick={clearInspectedSnapshot}
            className="text-[10px] font-semibold text-purple-300 bg-purple-950/70 hover:bg-purple-900 px-2 py-0.5 rounded border border-purple-500/40 transition-colors"
          >
            Exit Snapshot Mode
          </button>
        )}
      </div>

      <div className="space-y-2 overflow-y-auto max-h-[460px] pr-1">
        {historyEntries.map((entry: any, index: number) => {
          const res = entry.result;
          const isInspected = inspectedSnapshot === entry.state;

          // Compute register diffs
          const regDiffs: string[] = [];
          if (res) {
            const prevRegs = res.previousState.registers;
            const newRegs = res.newState.registers;
            for (const r of ['R0', 'R1', 'R2', 'R3', 'ACC', 'MAR', 'MDR'] as RegisterName[]) {
              if (prevRegs[r] !== newRegs[r]) {
                regDiffs.push(`${r}: ${prevRegs[r]} -> ${newRegs[r]}`);
              }
            }
          }

          // Compute flag diffs
          const flagDiffs: string[] = [];
          if (res) {
            const pf = res.previousState.flags;
            const nf = res.newState.flags;
            if (pf.zero !== nf.zero) flagDiffs.push(`Z=${nf.zero ? 1 : 0}`);
            if (pf.carry !== nf.carry) flagDiffs.push(`C=${nf.carry ? 1 : 0}`);
            if (pf.negative !== nf.negative) flagDiffs.push(`N=${nf.negative ? 1 : 0}`);
          }

          return (
            <div
              key={index}
              onClick={() => setInspectedSnapshot(entry.state)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                isInspected
                  ? 'bg-purple-950/60 border-purple-500/70 shadow-xs ring-1 ring-purple-400'
                  : 'bg-[#263342] border-[#3A4553] hover:border-[#4B5563]'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold text-[#6B7280]">
                    #{index + 1}
                  </span>
                  <span className="font-mono font-bold text-xs text-[#34D399]">
                    {res?.instruction?.raw || 'Instruction Snapshot'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {isInspected ? (
                    <span className="text-[9px] font-bold text-purple-300 bg-purple-950 px-1.5 py-0.5 rounded flex items-center gap-1 border border-purple-500/40">
                      <Eye className="w-2.5 h-2.5" /> Viewing
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#9CA3AF] hover:text-[#F9FAFB] flex items-center gap-0.5">
                      <span>Inspect</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>

              {/* State diffs tags */}
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px]">
                {regDiffs.length > 0 ? (
                  regDiffs.map((diff, dIdx) => (
                    <span key={dIdx} className="bg-[#111827] text-[#93C5FD] font-mono font-semibold px-1.5 py-0.5 rounded border border-[#374151]">
                      {diff}
                    </span>
                  ))
                ) : (
                  <span className="text-[#6B7280] font-mono">No register change</span>
                )}

                {flagDiffs.length > 0 && (
                  <span className="bg-amber-950/60 text-amber-300 font-mono font-semibold px-1.5 py-0.5 rounded border border-amber-500/30">
                    Flags: {flagDiffs.join(', ')}
                  </span>
                )}
              </div>

              <div className="text-[10px] text-[#9CA3AF] mt-1 line-clamp-1">
                {res?.explanation?.after || 'State recorded in history stack.'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
