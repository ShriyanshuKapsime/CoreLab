import React from 'react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export const InstructionPanel: React.FC = () => {
  const { instructions, snapshot, inspectedSnapshot } = useSimulatorStore();
  const displaySnapshot = inspectedSnapshot || snapshot;
  const currentPC = displaySnapshot.registers.PC;

  return (
    <div className="bg-[#1F2937] text-[#F9FAFB] rounded-xl flex flex-col h-full">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#374151] mb-2.5 shrink-0">
        <div>
          <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
            Program Instructions
          </h3>
          <span className="text-[10px] text-[#9CA3AF]">Instruction Memory • {instructions.length} Instructions</span>
        </div>
        <span className="text-[10px] font-mono font-semibold text-[#34D399] bg-[#064E3B] px-2 py-0.5 rounded border border-emerald-500/40">
          PC: 0x{currentPC.toString(16).padStart(2, '0').toUpperCase()}
        </span>
      </div>

      {/* Instruction List */}
      <div className="flex-1 overflow-y-auto space-y-1 font-mono text-xs pr-1 max-h-[460px]">
        {instructions.map((inst, idx) => {
          const isCurrent = idx === currentPC;
          const isPassed = idx < currentPC;

          return (
            <div
              key={idx}
              className={`p-2 rounded-lg border flex items-center justify-between transition-all ${
                isCurrent
                  ? 'bg-[#064E3B]/40 border-emerald-500/60 text-[#34D399] font-bold shadow-xs ring-1 ring-emerald-500/40'
                  : isPassed
                  ? 'bg-[#18202F] border-[#374151]/50 text-[#6B7280]'
                  : 'bg-[#263342] border-[#3A4553] text-[#D1D5DB]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`text-[10px] w-6 text-right font-mono ${
                  isCurrent ? 'text-[#34D399] font-bold' : isPassed ? 'text-[#6B7280]' : 'text-[#9CA3AF]'
                }`}>
                  0x{idx.toString(16).padStart(2, '0').toUpperCase()}
                </span>
                
                {isCurrent ? (
                  <ArrowRight className="w-3.5 h-3.5 text-[#34D399] animate-pulse shrink-0" />
                ) : isPassed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                ) : (
                  <span className="w-3.5 h-3.5 inline-block text-[#4B5563] text-center shrink-0">•</span>
                )}

                <span className={`font-mono ${isCurrent ? 'text-[#34D399] font-bold' : isPassed ? 'text-[#9CA3AF]' : 'text-[#F9FAFB] font-semibold'}`}>
                  {inst.opcode}
                </span>

                <span className={isCurrent ? 'text-emerald-200 font-medium' : isPassed ? 'text-[#6B7280]' : 'text-[#9CA3AF]'}>
                  {inst.operands.map(o => o.raw).join(', ')}
                </span>
              </div>

              {inst.comment && (
                <span className="text-[10px] text-[#6B7280] italic line-clamp-1 max-w-[150px]">
                  ; {inst.comment}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
