import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Gauge,
  Cpu,
  Layers
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import type { ExecutionSpeed } from '../../../store/simulatorStore';

export const ExecutionControls: React.FC = () => {
  const { 
    stepInstruction,
    stepMicro,
    stepBackward, 
    isPlaying, 
    toggleAutoplay, 
    resetSimulation, 
    speed, 
    setSpeed, 
    executionMode,
    setExecutionMode,
    snapshot, 
    cpuEngine,
    inspectedSnapshot,
    clearInspectedSnapshot,
    clockPulse
  } = useSimulatorStore();

  const speeds: ExecutionSpeed[] = [0.5, 1, 1.5, 2];
  const canStepBack = cpuEngine.getHistoryLength() > 0;
  const isHalted = snapshot.isHalted;

  const handleStep = () => {
    if (inspectedSnapshot) clearInspectedSnapshot();
    if (executionMode === 'micro') {
      stepMicro();
    } else {
      stepInstruction();
    }
  };

  const handleStepBackward = () => {
    if (inspectedSnapshot) clearInspectedSnapshot();
    stepBackward();
  };

  const currentMicro = snapshot.microStep;

  return (
    <div className="bg-[#1F2937] border border-[#374151] rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-[#F9FAFB]">
      {/* Row 1 on mobile: Mode Segmented Pill + Speed Pill (Desktop left aligned) */}
      <div className="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto order-1">
        {/* Mode Selector Segmented Pill */}
        <div className="inline-flex rounded-lg bg-[#111827] p-0.5 border border-[#374151] text-xs" data-tour="execution-mode">
          <button
            onClick={() => setExecutionMode('instruction')}
            title="Step by full instruction cycles"
            className={`px-2.5 sm:px-3 py-1 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              executionMode === 'instruction'
                ? 'bg-[#3A4553] text-[#F9FAFB] shadow-xs font-bold border border-[#4B5563]'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">Instruction-Step</span>
            <span className="sm:hidden">Instruction</span>
          </button>
          <button
            onClick={() => setExecutionMode('micro')}
            title="Step through individual machine clock cycles (T0 -> T1 -> T2 -> T3 -> T4)"
            className={`px-2.5 sm:px-3 py-1 rounded-md font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
              executionMode === 'micro'
                ? 'bg-[#3A4553] text-[#F9FAFB] shadow-xs font-bold border border-[#4B5563]'
                : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-[#34D399]" />
            <span className="hidden sm:inline">Micro-Step (T-State)</span>
            <span className="sm:hidden">Micro-Step</span>
          </button>
        </div>

        {/* Speed Controls on Mobile (inline in Row 1) */}
        <div className="sm:hidden inline-flex rounded-lg bg-[#111827] p-0.5 border border-[#374151]">
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-0.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                speed === s
                  ? 'bg-slate-700 text-white shadow-xs font-bold border border-slate-600'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Row 2 on mobile: Execution Step, Autoplay, Prev, Reset Actions */}
      <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2.5 w-full sm:w-auto order-2 sm:order-1" data-tour="execution-controls">
        {/* Previous Step (Undo) */}
        <button
          onClick={handleStepBackward}
          disabled={!canStepBack}
          title="Step back to previous CPU state"
          className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            canStepBack
              ? 'bg-[#2A3441] hover:bg-[#344252] text-[#F9FAFB] border-[#3A4553] shadow-xs cursor-pointer'
              : 'bg-[#18202F] text-[#4B5563] border-[#374151] cursor-not-allowed opacity-50'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {/* Unified Primary Execution Step Button */}
        <button
          onClick={handleStep}
          disabled={isHalted}
          title={
            executionMode === 'micro'
              ? 'Advance one clock cycle / T-State (FETCH → DECODE → EXECUTE → MEMORY → WRITE-BACK)'
              : 'Execute the entire next instruction cycle'
          }
          className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border shadow-sm ${
            !isHalted
              ? 'bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] border-emerald-500/50 hover:shadow-emerald-950/50'
              : 'bg-[#18202F] text-[#4B5563] border-[#374151] cursor-not-allowed opacity-60'
          }`}
        >
          {executionMode === 'micro' ? (
            <>
              <Cpu className={`w-3.5 h-3.5 shrink-0 ${clockPulse ? 'text-[#34D399] scale-110' : 'text-emerald-400'}`} />
              <span className="truncate">Step {currentMicro ? `${currentMicro.tState}` : 'T-State'}</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </>
          ) : (
            <>
              <span className="truncate">Step Instruction</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </>
          )}
        </button>

        {/* Autoplay / Pause */}
        <button
          onClick={toggleAutoplay}
          disabled={isHalted && !isPlaying}
          title={isPlaying ? 'Pause simulation' : 'Autoplay continuous execution'}
          className={`inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
            isPlaying
              ? 'bg-[#78350F] hover:bg-amber-900 text-[#FDE68A] border-amber-500/50 shadow-xs ring-1 ring-amber-500/30'
              : isHalted
              ? 'bg-[#18202F] text-[#4B5563] border-[#374151] cursor-not-allowed opacity-50'
              : 'bg-[#2A3441] hover:bg-[#344252] text-[#F9FAFB] border-[#3A4553] shadow-xs'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="hidden xs:inline">Pause</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current shrink-0" />
              <span className="hidden xs:inline">Autoplay</span>
            </>
          )}
        </button>

        {/* Reset */}
        <button
          onClick={resetSimulation}
          title="Reset CPU to initial program state"
          className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#2A3441] hover:bg-[#344252] text-[#D1D5DB] hover:text-[#F9FAFB] border border-[#3A4553] shadow-xs transition-all cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
          <span className="hidden xs:inline">Reset</span>
        </button>
      </div>

      {/* Right Section on Desktop: T-State Badge & Desktop Speed Control */}
      <div className="hidden sm:flex flex-wrap items-center gap-2.5 order-3">
        {/* Live T-State Machine Badge */}
        {executionMode === 'micro' && currentMicro && (
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold bg-[#111827] text-[#34D399] px-2.5 py-1 rounded-lg border border-emerald-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" />
            <span>{currentMicro.tState}: {currentMicro.stage}</span>
            <span className="text-[#6B7280] font-normal text-[10px]">({currentMicro.index + 1}/{currentMicro.total})</span>
          </div>
        )}

        {/* Speed Controls */}
        <div className="flex items-center gap-1.5 text-xs text-[#9CA3AF]">
          <Gauge className="w-3.5 h-3.5 text-[#6B7280]" />
          <span className="font-medium">Speed:</span>
        </div>

        <div className="inline-flex rounded-lg bg-[#111827] p-0.5 border border-[#374151]">
          {speeds.map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`px-2 py-0.5 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                speed === s
                  ? 'bg-slate-700 text-white shadow-xs font-bold border border-slate-600'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
