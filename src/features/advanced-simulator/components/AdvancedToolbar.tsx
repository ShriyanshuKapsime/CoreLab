import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  Undo2, 
  Gauge, 
  AlertTriangle,
  Radio
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import type { ExecutionSpeed } from '../../../store/simulatorStore';

export const AdvancedToolbar: React.FC = () => {
  const {
    snapshot,
    isPlaying,
    speed,
    executionMode,
    toggleAutoplay,
    stepInstruction,
    stepMicro,
    stepBack,
    resetSimulation,
    setExecutionMode,
    setSpeed,
    reverseSnapshotStack,
    breakpointHit,
    watchpointHit,
  } = useAdvancedSimulatorStore();

  const { stage, cycleCount, instructionCount, registers, isHalted, microStep } = snapshot;

  const handleStep = () => {
    if (executionMode === 'instruction') {
      stepInstruction();
    } else {
      stepMicro();
    }
  };

  const speedOptions: ExecutionSpeed[] = [0.5, 1, 1.5, 2];

  const getStageColor = (stg: string) => {
    switch (stg) {
      case 'FETCH': return 'bg-sky-950 text-sky-400 border-sky-800';
      case 'DECODE': return 'bg-indigo-950 text-indigo-400 border-indigo-800';
      case 'EXECUTE': return 'bg-amber-950 text-amber-400 border-amber-800';
      case 'MEMORY': return 'bg-purple-950 text-purple-400 border-purple-800';
      case 'WRITE_BACK': return 'bg-emerald-950 text-emerald-400 border-emerald-800';
      case 'HALTED': return 'bg-rose-950 text-rose-400 border-rose-800';
      default: return 'bg-[#263342] text-[#9CA3AF] border-[#3A4553]';
    }
  };

  return (
    <div className="space-y-2">
      {/* Breakpoint Hit Banner */}
      {breakpointHit && (
        <div className="flex items-center justify-between px-4 py-2 bg-red-950/90 border border-red-700/80 rounded-xl text-xs text-red-100 shadow-md animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <span className="p-1 rounded-md bg-red-900 border border-red-700 text-red-300">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <div>
              <span className="font-bold text-red-200 uppercase tracking-wide">Breakpoint Hit</span>
              <span className="mx-2 text-red-400">|</span>
              <span className="font-mono text-red-300">PC: 0x{breakpointHit.address.toString(16).padStart(2, '0').toUpperCase()}</span>
              <span className="ml-2 font-mono text-white bg-red-900/60 px-1.5 py-0.5 rounded border border-red-800">
                {breakpointHit.instruction}
              </span>
            </div>
          </div>
          <button
            onClick={() => useAdvancedSimulatorStore.setState({ breakpointHit: null })}
            className="px-2.5 py-1 bg-red-900/80 hover:bg-red-800 text-red-200 rounded-md font-medium text-[11px] transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Watchpoint Hit Banner */}
      {watchpointHit && (
        <div className="flex items-center justify-between px-4 py-2 bg-amber-950/90 border border-amber-700/80 rounded-xl text-xs text-amber-100 shadow-md animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5">
            <span className="p-1 rounded-md bg-amber-900 border border-amber-700 text-amber-300">
              <Radio className="w-4 h-4 animate-pulse" />
            </span>
            <div>
              <span className="font-bold text-amber-200 uppercase tracking-wide">Watchpoint Triggered</span>
              <span className="mx-2 text-amber-400">|</span>
              <span className="font-mono text-amber-300 font-bold">{watchpointHit.target}</span>
              <span className="ml-2 text-amber-200">
                Changed from <span className="font-mono font-bold text-white">{String(watchpointHit.prevValue)}</span> to{' '}
                <span className="font-mono font-bold text-[#34D399]">{String(watchpointHit.currValue)}</span>
              </span>
            </div>
          </div>
          <button
            onClick={() => useAdvancedSimulatorStore.setState({ watchpointHit: null })}
            className="px-2.5 py-1 bg-amber-900/80 hover:bg-amber-800 text-amber-200 rounded-md font-medium text-[11px] transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Execution Toolbar */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-2.5 sm:p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3" data-tour="advanced-toolbar">
        {/* Left: Execution Controls (Steps, Autoplay, Reverse, Reset) */}
        <div className="flex items-center justify-between sm:justify-start gap-1.5 sm:gap-2 w-full sm:w-auto">
          {/* Step Back (Reverse Execution) */}
          <button
            onClick={() => stepBack()}
            disabled={reverseSnapshotStack.length === 0 || isPlaying}
            className={`flex items-center justify-center gap-1 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer shrink-0 active:scale-95 ${
              reverseSnapshotStack.length > 0 && !isPlaying
                ? 'bg-[#263342] hover:bg-[#324154] text-[#F9FAFB] border-[#3A4553] shadow-sm'
                : 'bg-[#18202C] text-[#6B7280] border-[#2A3441] cursor-not-allowed opacity-60'
            }`}
            title="Step Back to Previous CPU State (Reverse Execution)"
          >
            <Undo2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="hidden xs:inline">Step Back</span>
            {reverseSnapshotStack.length > 0 && (
              <span className="text-[10px] text-[#9CA3AF] px-1 rounded bg-[#1B2431]">
                {reverseSnapshotStack.length}
              </span>
            )}
          </button>

          {/* Primary Step Button */}
          <button
            onClick={handleStep}
            disabled={isHalted || isPlaying}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 sm:py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer active:scale-98 ${
              isHalted || isPlaying
                ? 'bg-[#1F2937] text-[#6B7280] border border-[#374151] cursor-not-allowed'
                : 'bg-slate-100 hover:bg-white text-slate-950 border border-slate-300'
            }`}
            title={executionMode === 'instruction' ? 'Execute Next Complete Instruction' : 'Execute Next T-State Clock Pulse'}
          >
            <ChevronRight className="w-4 h-4 fill-current shrink-0" />
            <span className="truncate">
              {executionMode === 'instruction' ? 'Next Instruction' : `Step T-State (${microStep?.tState || 'T0'})`}
            </span>
          </button>

          {/* Autoplay Run/Pause */}
          <button
            onClick={() => toggleAutoplay()}
            disabled={isHalted}
            className={`flex items-center justify-center gap-1 px-3 sm:px-3.5 py-2 sm:py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 active:scale-95 ${
              isPlaying
                ? 'bg-amber-950 text-amber-300 border border-amber-700 animate-pulse'
                : isHalted
                ? 'bg-[#18202C] text-[#6B7280] border-[#2A3441] cursor-not-allowed'
                : 'bg-[#263342] hover:bg-[#324154] text-[#F9FAFB] border-[#3A4553]'
            }`}
            title="Autoplay Simulation"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current shrink-0" />
                <span className="hidden xs:inline">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current text-slate-300 shrink-0" />
                <span className="hidden xs:inline">Run</span>
              </>
            )}
          </button>

          {/* Reset */}
          <button
            onClick={() => resetSimulation()}
            className="flex items-center justify-center gap-1 px-2.5 sm:px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium bg-[#263342] hover:bg-[#324154] text-[#9CA3AF] hover:text-[#F9FAFB] border border-[#3A4553] transition-colors cursor-pointer shrink-0 active:scale-95"
            title="Reset Simulation to Initial State"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline">Reset</span>
          </button>
        </div>

        {/* Center: Mode & Speed Selectors */}
        <div className="flex items-center justify-between sm:justify-start flex-wrap gap-2 sm:gap-2.5 w-full sm:w-auto">
          {/* Execution Mode Selector */}
          <div className="flex items-center bg-[#18202C] p-0.5 rounded-lg border border-[#374151]">
            <button
              onClick={() => setExecutionMode('instruction')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                executionMode === 'instruction'
                  ? 'bg-slate-700 text-white font-bold shadow-sm'
                  : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
              }`}
            >
              Instruction
            </button>
            <button
              onClick={() => setExecutionMode('micro')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all cursor-pointer ${
                executionMode === 'micro'
                  ? 'bg-slate-700 text-white font-bold shadow-sm'
                  : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
              }`}
            >
              Micro-Step (T-State)
            </button>
          </div>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-[#18202C] px-2 py-0.5 rounded-lg border border-[#374151]">
            <Gauge className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
            <div className="flex items-center gap-0.5">
              {speedOptions.map((s) => (
                <button
                  key={s}
                  onClick={() => setSpeed(s)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-colors cursor-pointer ${
                    speed === s
                      ? 'bg-slate-700 text-white font-bold'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Telemetry Badges */}
        <div className="flex items-center justify-between sm:justify-end gap-2 font-mono text-xs w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-[#374151]/40">
          {/* Stage & T-State */}
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`px-2 py-1 rounded-lg border font-bold text-[10px] tracking-wide uppercase ${getStageColor(stage)}`}>
              {stage}
            </span>
            {microStep?.tState && (
              <span className="px-2 py-1 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-800 font-bold text-[10px]">
                {microStep.tState}
              </span>
            )}
          </div>

          {/* Unified Telemetry Strip */}
          <div className="flex items-center bg-[#18202C] border border-[#374151] rounded-lg px-2.5 py-1 text-[11px] gap-2.5 divide-x divide-[#374151] overflow-x-auto shrink-0">
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-[#9CA3AF]">CYCLES:</span>
              <span className="font-bold text-[#F9FAFB]">{cycleCount}</span>
            </div>
            <div className="flex items-center gap-1 pl-2.5">
              <span className="text-[10px] text-[#9CA3AF]">INSTS:</span>
              <span className="font-bold text-[#F9FAFB]">{instructionCount}</span>
            </div>
            <div className="flex items-center gap-1 pl-2.5">
              <span className="text-[10px] text-[#9CA3AF]">PC:</span>
              <span className="font-bold text-slate-200">
                0x{registers.PC.toString(16).padStart(2, '0').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
