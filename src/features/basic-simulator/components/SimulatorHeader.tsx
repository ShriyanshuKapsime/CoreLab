import React, { useState } from 'react';
import { 
  ChevronDown, 
  ArrowLeft,
  Eye,
  CheckCircle2,
  Plus,
  Shuffle,
  RotateCcw,
  Clipboard,
  X,
  Trophy,
  Database,
  Cpu,
  Code
} from 'lucide-react';
import { EXPERIMENTS } from '../../../data/experiments';
import type { Experiment } from '../../../data/experiments';
import { useSimulatorStore } from '../../../store/simulatorStore';
import { TourReplayButton } from '../../onboarding';

export const SimulatorHeader: React.FC = () => {
  const { 
    selectedExperiment, 
    selectExperiment, 
    snapshot, 
    currentInstruction,
    lastResult,
    inspectedSnapshot, 
    clearInspectedSnapshot, 
    navigateTo 
  } = useSimulatorStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const displaySnapshot = inspectedSnapshot || snapshot;
  const currentMicro = displaySnapshot.microStep;

  const renderProgramIcon = (exp: Experiment, className = "w-4 h-4") => {
    switch (exp.iconName) {
      case 'plus':
        return <Plus className={className} />;
      case 'shuffle':
        return <Shuffle className={className} />;
      case 'rotate-ccw':
        return <RotateCcw className={className} />;
      case 'clipboard':
        return <Clipboard className={className} />;
      case 'x':
        return <X className={className} />;
      case 'trophy':
        return <Trophy className={className} />;
      case 'database':
        return <Database className={className} />;
      default:
        return <Cpu className={className} />;
    }
  };

  const getStatusBadge = () => {
    if (inspectedSnapshot) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-950/70 text-purple-300 border border-purple-500/40">
          <Eye className="w-3.5 h-3.5 text-purple-400" />
          <span>HISTORY SNAPSHOT</span>
        </span>
      );
    }
    if (displaySnapshot.isHalted) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#064E3B] text-[#34D399] border border-emerald-500/50 shadow-xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
          <span>COMPLETED</span>
        </span>
      );
    }

    const tState = currentMicro?.tState;
    if (tState === 'T0' || displaySnapshot.stage === 'FETCH') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-950/70 text-blue-300 border border-blue-500/40 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          <span>T0: FETCH</span>
        </span>
      );
    }
    if (tState === 'T1' || displaySnapshot.stage === 'DECODE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-purple-950/70 text-purple-300 border border-purple-500/40 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          <span>T1: DECODE</span>
        </span>
      );
    }
    if (tState === 'T2' || displaySnapshot.stage === 'EXECUTE') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-950/70 text-amber-300 border border-amber-500/40 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
          <span>T2: EXECUTE</span>
        </span>
      );
    }
    if (tState === 'T3' || displaySnapshot.stage === 'MEMORY') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-teal-950/70 text-teal-300 border border-teal-500/40 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse" />
          <span>T3: MEMORY</span>
        </span>
      );
    }
    if (tState === 'T4' || displaySnapshot.stage === 'WRITE_BACK') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-950/70 text-[#34D399] border border-emerald-500/40 shadow-xs">
          <span className="w-2 h-2 rounded-full bg-[#34D399]" />
          <span>T4: WRITE-BACK</span>
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#18202F] text-[#9CA3AF] border border-[#374151]">
        <span className="w-2 h-2 rounded-full bg-[#6B7280]" />
        <span>READY</span>
      </span>
    );
  };

  const activeCodeDisplay = currentInstruction
    ? `${currentInstruction.opcode} ${currentInstruction.operands.map(o => o.raw).join(', ')}`
    : lastResult
    ? `${lastResult.instruction.opcode} ${lastResult.instruction.operands.map(o => o.raw).join(', ')}`
    : displaySnapshot.irString || 'NOP';

  return (
    <div className="bg-[#1F2937] border border-[#374151] rounded-xl px-4 py-2.5 shadow-md space-y-2">
      {/* Time-Travel Alert Banner if inspecting snapshot */}
      {inspectedSnapshot && (
        <div className="bg-purple-950/50 border border-purple-500/40 text-purple-200 px-3 py-1.5 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-purple-400" />
            <span className="font-semibold">
              Time-Travel Mode: Viewing historical CPU state. Live execution is paused and preserved.
            </span>
          </div>
          <button
            onClick={clearInspectedSnapshot}
            className="px-2.5 py-1 bg-purple-600 text-white rounded-md font-medium hover:bg-purple-500 transition-colors text-xs cursor-pointer"
          >
            Return to Live State
          </button>
        </div>
      )}

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Left: Breadcrumbs + Program Selector + Machine State */}
        <div className="flex items-center justify-between sm:justify-start flex-wrap gap-2 w-full lg:w-auto">
          <button
            onClick={() => navigateTo('dashboard')}
            className="text-xs text-[#9CA3AF] hover:text-[#F9FAFB] flex items-center gap-1 font-semibold transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Dashboard</span>
          </button>

          <span className="text-[#4B5563] shrink-0">/</span>

          {/* Program Selector Button & Menu */}
          <div className="relative inline-block text-left flex-1 min-w-[130px] max-w-[210px] sm:max-w-none" data-tour="program-selector">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full inline-flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 bg-[#263342] hover:bg-[#324050] text-[#F9FAFB] text-xs font-semibold rounded-lg transition-colors border border-[#3A4553] cursor-pointer shadow-xs truncate"
            >
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span className="text-[#34D399] flex items-center shrink-0">
                  {selectedExperiment && renderProgramIcon(selectedExperiment, "w-3.5 h-3.5")}
                </span>
                <span className="truncate">{selectedExperiment?.title || 'Choose a Program'}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0 ml-1" />
            </button>

            {dropdownOpen && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setDropdownOpen(false)} 
                />
                <div className="origin-top-left absolute left-0 mt-2 w-72 max-w-[calc(100vw-32px)] rounded-2xl shadow-2xl bg-[#1F2937] border border-[#374151] ring-1 ring-black/50 z-50 p-2 space-y-1">
                  <div className="px-3 py-2 text-xs font-bold text-[#F9FAFB] flex items-center gap-2 border-b border-[#374151]/60 mb-1">
                    <span>Choose a Predefined Program</span>
                  </div>

                  {EXPERIMENTS.map((exp) => {
                    const isSelected = selectedExperiment?.id === exp.id;
                    return (
                      <button
                        key={exp.id}
                        onClick={() => {
                          selectExperiment(exp);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center gap-2.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#064E3B] text-[#34D399] font-medium border border-emerald-500/30'
                            : 'text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#2A3441]'
                        }`}
                      >
                        <span className={isSelected ? 'text-[#34D399]' : 'text-[#6B7280]'}>
                          {renderProgramIcon(exp, "w-4 h-4")}
                        </span>
                        <span className="font-medium text-xs flex-1">{exp.title}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto sm:ml-0">
            {getStatusBadge()}
            <TourReplayButton tourId="basic-simulator" />
          </div>
        </div>

        {/* Center/Right: Current Instruction + Hardware Telemetry Metrics */}
        <div className="flex items-center justify-between sm:justify-end flex-wrap gap-2 w-full lg:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-[#374151]/40">
          {/* Active Instruction Bar */}
          <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#18202F] px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg border border-[#374151] text-xs flex-1 sm:flex-initial min-w-0 truncate">
            <Code className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
            <span className="text-[#9CA3AF] font-medium text-[11px] hidden xs:inline">Inst:</span>
            <span className="font-mono font-bold text-[#F9FAFB] truncate">
              {activeCodeDisplay}
            </span>
          </div>

          {/* Metrics Pill */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-xs text-[#D1D5DB] bg-[#111827] px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg border border-[#374151]">
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase text-[#6B7280] font-medium">C:</span>
              <span className="font-mono font-bold text-[#F9FAFB] text-xs">{displaySnapshot.cycleCount}</span>
            </div>
            <div className="w-px h-3.5 bg-[#374151]" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase text-[#6B7280] font-medium">I:</span>
              <span className="font-mono font-bold text-[#F9FAFB] text-xs">{displaySnapshot.instructionCount}</span>
            </div>
            <div className="w-px h-3.5 bg-[#374151]" />
            <div className="flex items-center gap-1">
              <span className="text-[10px] uppercase text-[#6B7280] font-medium">PC:</span>
              <span className="font-mono font-bold text-[#34D399] text-xs">
                0x{displaySnapshot.registers.PC.toString(16).padStart(2, '0').toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
