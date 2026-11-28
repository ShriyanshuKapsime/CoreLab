import React from 'react';
import { 
  Info, 
  CheckCircle2,
  Terminal,
  Zap
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';

interface EducationalExplanationPanelProps {
  compact?: boolean;
}

export const EducationalExplanationPanel: React.FC<EducationalExplanationPanelProps> = ({ compact = false }) => {
  const { explanation, lastResult, currentInstruction, snapshot } = useSimulatorStore();

  const isHalted = snapshot.isHalted;
  const isStart = snapshot.cycleCount === 0 && !lastResult;
  const currentMicro = snapshot.microStep;

  // RTL and Control Signals to display
  const rtlOps = currentMicro?.rtlOperations || explanation?.rtlOperations || [];
  const controlSignals = currentMicro?.controlSignals || explanation?.controlSignals || [];

  return (
    <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-4 shadow-md flex flex-col space-y-3.5 text-[#F9FAFB]" data-tour="execution-explainer">
      {/* Top Banner: Stage & Current Instruction */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2.5 border-b border-[#374151]">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-[#18202F] text-slate-300 flex items-center justify-center border border-slate-700">
            <Info className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-[#F9FAFB] tracking-wide uppercase">
              Educational Execution Explainer
            </h3>
            <p className="text-[10px] text-slate-400">Instruction mechanics, T-State transitions & state diffs</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {currentInstruction && !isHalted && (
            <span className="text-[11px] font-mono font-bold bg-[#111827] text-slate-200 px-2.5 py-1 rounded-lg border border-[#374151] flex items-center gap-1.5">
              <span className="text-slate-400">TARGET:</span>
              <span className="text-[#F9FAFB]">{currentInstruction.raw}</span>
            </span>
          )}
          {lastResult && (
            <span className="text-[11px] font-mono font-bold bg-[#18202F] text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5">
              <span className="text-slate-400">EXECUTED:</span>
              <span className="text-slate-100">{lastResult.instruction.raw}</span>
            </span>
          )}
          {isHalted && (
            <span className="text-[11px] font-semibold bg-[#18202F] text-slate-200 px-2.5 py-1 rounded-lg border border-slate-700 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Program Finished</span>
            </span>
          )}
        </div>
      </div>

      {/* Actual Micro-Operations & Hardware Control Lines Banner */}
      {(rtlOps.length > 0 || controlSignals.length > 0) && (
        <div className="bg-[#18202F] border border-[#374151] rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-[#F9FAFB]">
              <Terminal className="w-3.5 h-3.5 text-slate-400" />
              <span className="uppercase text-[11px] tracking-wide">
                {currentMicro ? `${currentMicro.tState}: ${currentMicro.subStageName}` : 'Machine Cycle Micro-Operations'}
              </span>
            </div>
            {currentMicro && (
              <span className="text-[10px] font-mono text-slate-300 bg-[#111827] px-2 py-0.5 rounded border border-[#374151]">
                Clock Pulse {currentMicro.index + 1} of {currentMicro.total}
              </span>
            )}
          </div>

          {/* RTL Micro-ops list - Clean 2-column console rows */}
          {rtlOps.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              <div className="text-[10px] font-mono font-semibold text-slate-400 flex items-center gap-1">
                <span>RTL Transfers:</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {rtlOps.map((op, idx) => (
                  <div
                    key={idx}
                    className="font-mono text-[11px] bg-[#0E131F] text-slate-200 px-2.5 py-1 rounded-md border border-slate-800 flex items-center gap-2"
                  >
                    <span className="text-slate-500 text-[10px] select-none font-bold shrink-0">
                      {(idx + 1).toString().padStart(2, '0')}
                    </span>
                    <span className="break-all leading-tight">{op}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Control Lines asserted */}
          {controlSignals.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800">
              <span className="text-[10px] font-mono font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Zap className="w-3 h-3 text-slate-400" />
                Asserted Lines:
              </span>
              {controlSignals.map((sig, idx) => (
                <span
                  key={idx}
                  className="font-mono text-[10px] font-semibold bg-slate-800/80 text-slate-300 px-2 py-0.5 rounded border border-slate-700/80"
                >
                  {sig}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3 Structured Columns: BEFORE, DURING, AFTER */}
      <div className={`grid ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'} gap-3`}>
        {/* 1. BEFORE EXECUTION */}
        <div className="bg-[#18202F] border border-[#2D3748] rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#2D3748] mb-2.5">
              <span className="px-2 py-0.5 rounded bg-[#111827] text-[11px] font-mono font-bold text-slate-300 border border-slate-700">
                01 BEFORE
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-[#111827] text-slate-400 border border-slate-800">
                Pre-Condition
              </span>
            </div>

            <div className="text-xs font-bold text-[#F9FAFB] mb-1">
              What is the starting CPU state?
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              {isStart
                ? 'CPU is initialized at PC=0x00. Click "Step Instruction" or "Step T-State" to begin machine execution.'
                : isHalted
                ? 'All instructions completed. Program counter and general registers are frozen.'
                : explanation?.before || 'Awaiting instruction evaluation.'}
            </p>
          </div>

          <div className="mt-3 pt-2 border-t border-[#2D3748] text-[10px] text-slate-400 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Pre-execution register inputs</span>
          </div>
        </div>

        {/* 2. DURING EXECUTION */}
        <div className="bg-[#18202F] border border-[#2D3748] rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#2D3748] mb-2.5">
              <span className="px-2 py-0.5 rounded bg-[#111827] text-[11px] font-mono font-bold text-slate-300 border border-slate-700">
                02 DURING
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#111827] text-slate-400 border border-slate-800">
                {currentMicro ? `${currentMicro.tState}: ${currentMicro.stage}` : `STAGE: ${snapshot.stage}`}
              </span>
            </div>

            <div className="text-xs font-bold text-[#F9FAFB] mb-1">
              What is happening in the hardware?
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              {isStart
                ? 'CPU internal buses and ALU logic gates are in low-power standby awaiting clock pulses.'
                : isHalted
                ? 'Clock generator disabled by Control Unit. CPU is in permanent HALT state.'
                : currentMicro
                ? currentMicro.description
                : explanation?.during || 'Machine cycle micro-operations active.'}
            </p>
          </div>

          <div className="mt-3 pt-2 border-t border-[#2D3748] text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span className="truncate max-w-[180px]">
              Active: {snapshot.activeComponents.slice(0, 3).join(', ') || 'Standby'}
            </span>
            {currentMicro && (
              <span className="text-slate-300 font-bold">T{currentMicro.index}</span>
            )}
          </div>
        </div>

        {/* 3. AFTER EXECUTION */}
        <div className="bg-[#18202F] border border-[#2D3748] rounded-xl p-3.5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-[#2D3748] mb-2.5">
              <span className="px-2 py-0.5 rounded bg-[#111827] text-[11px] font-mono font-bold text-slate-300 border border-slate-700">
                03 AFTER
              </span>
              <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded bg-[#111827] text-slate-400 border border-slate-800">
                State Effect
              </span>
            </div>

            <div className="text-xs font-bold text-[#F9FAFB] mb-1">
              What just changed or latched?
            </div>

            <p className="text-slate-400 text-xs leading-relaxed">
              {isStart
                ? 'Initial state: All general registers and flags are initialized. Ready for execution.'
                : isHalted
                ? 'Program completed. Final register outputs, RAM contents, and status flags preserved.'
                : explanation?.after || 'State latched into destination registers and status flags updated.'}
            </p>
          </div>

          <div className="mt-3 pt-2 border-t border-[#2D3748] text-[10px] text-slate-400 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
            <span>Updated registers, RAM & flags</span>
          </div>
        </div>
      </div>
    </div>
  );
};
