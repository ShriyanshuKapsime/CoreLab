import React from 'react';
import { 
  Code2, 
  Layers, 
  Activity, 
  Database, 
  Flag, 
  ArrowLeft, 
  CircleDot
} from 'lucide-react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import type { AdvancedMainTab, AdvancedSubTab } from '../../../store/advancedSimulatorStore';
import { AssemblyEditor } from '../components/AssemblyEditor';
import { AdvancedToolbar } from '../components/AdvancedToolbar';
import { CPUArchitectureView } from '../../basic-simulator/components/CPUArchitectureView';
import { AdvancedRegisterInspector } from '../components/AdvancedRegisterInspector';
import { AdvancedMemoryInspector } from '../components/AdvancedMemoryInspector';
import { AdvancedDebuggerPanel } from '../components/AdvancedDebuggerPanel';
import { ExecutionTracePanel } from '../components/ExecutionTracePanel';
import { PipelineLaboratory } from '../components/PipelineLaboratory';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const AdvancedSimulatorPage: React.FC = () => {
  usePageTour('advanced-simulator');
  const { navigateTo } = useSimulatorStore();
  const advancedStore = useAdvancedSimulatorStore();

  const {
    mainTab,
    setMainTab,
    subTab,
    setSubTab,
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
    selectedSample,
    breakpoints,
    watchpoints,
  } = advancedStore;

  // Adapt advanced store to CustomDatapathStore interface for CPUArchitectureView
  const customDatapathStore = {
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
    experimentTitle: `Advanced Lab: ${selectedSample.title}`,
  };

  const mainTabs = [
    { id: 'workbench' as AdvancedMainTab, label: 'Assembly IDE & Datapath', mobileLabel: 'IDE & Datapath', icon: <Code2 className="w-4 h-4 shrink-0" /> },
    { id: 'pipeline' as AdvancedMainTab, label: '5-Stage Pipeline Lab', mobileLabel: 'Pipeline Lab', icon: <Layers className="w-4 h-4 shrink-0" /> },
    { id: 'trace' as AdvancedMainTab, label: 'Trace & Architecture Stats', mobileLabel: 'Trace & Stats', icon: <Activity className="w-4 h-4 shrink-0" /> },
  ];

  const subTabs = [
    { id: 'registers' as AdvancedSubTab, label: 'Registers & Flags', icon: <Flag className="w-3.5 h-3.5" /> },
    { id: 'ram' as AdvancedSubTab, label: 'Data RAM (256B)', icon: <Database className="w-3.5 h-3.5" /> },
    { 
      id: 'watchpoints' as AdvancedSubTab, 
      label: `Breakpoints & Watchpoints (${breakpoints.size + watchpoints.length})`, 
      icon: <CircleDot className="w-3.5 h-3.5" /> 
    },
  ];

  return (
    <div className="space-y-4 py-2 text-[#F9FAFB]">
      {/* Top Breadcrumb & Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 bg-[#1F2937] border border-[#374151] rounded-xl sm:rounded-2xl px-3.5 sm:px-5 py-2.5 sm:py-3.5 shadow-sm">
        <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <button
              onClick={() => navigateTo('dashboard')}
              className="flex items-center gap-1 text-xs text-[#9CA3AF] hover:text-[#F9FAFB] font-medium transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Dashboard</span>
            </button>
            <span className="text-[#4B5563] shrink-0">/</span>
            <div className="flex items-center gap-1.5 min-w-0">
              <div className="w-2 h-2 rounded-full bg-[#34D399] animate-pulse shrink-0" />
              <h1 className="text-xs sm:text-sm font-bold text-[#F9FAFB] tracking-wide truncate">
                ADVANCED WORKSTATION
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              8-Bit
            </span>
            <TourReplayButton tourId="advanced-simulator" />
          </div>
        </div>

        {/* Major View Tabs Switcher */}
        <div className="flex items-center bg-[#18202C] p-1 rounded-xl border border-[#374151] overflow-x-auto max-w-full scrollbar-none w-full sm:w-auto" data-tour="advanced-tabs">
          {mainTabs.map((tab) => {
            const isActive = mainTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMainTab(tab.id)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-slate-700 text-white font-bold border border-slate-600 shadow-sm'
                    : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                }`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab 1: Assembly IDE & Datapath Workbench */}
      {mainTab === 'workbench' && (
        <div className="space-y-4">
          {/* Top Execution Toolbar */}
          <AdvancedToolbar />

          {/* Split Workspace Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left Panel: Assembly Editor (40% width on lg/xl, comfortable height on mobile) */}
            <div className="lg:col-span-5 h-[420px] sm:h-[540px] lg:h-[760px] relative lg:sticky lg:top-18">
              <AssemblyEditor />
            </div>

            {/* Right Panel: Datapath View + Inspector Tabs (60% width on lg/xl) */}
            <div className="lg:col-span-7 space-y-4">
              {/* CPU Datapath Diagram (Shared Harvard SVG Architecture) */}
              <div className="bg-[#1F2937] border border-[#374151] rounded-xl overflow-hidden shadow-sm" data-tour="advanced-datapath">
                <CPUArchitectureView customStore={customDatapathStore} />
              </div>

              {/* Supporting Workbench Tabs */}
              <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-4 shadow-sm space-y-3" data-tour="advanced-inspectors">
                {/* Sub Tab Switcher */}
                <div className="flex items-center bg-[#18202C] p-1 rounded-xl border border-[#374151] overflow-x-auto">
                  {subTabs.map((tab) => {
                    const isActive = subTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setSubTab(tab.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#263342] text-[#34D399] border border-[#3A4553] shadow-sm'
                            : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sub Tab Contents */}
                <div>
                  {subTab === 'registers' && <AdvancedRegisterInspector />}
                  {subTab === 'ram' && <AdvancedMemoryInspector />}
                  {subTab === 'watchpoints' && <AdvancedDebuggerPanel />}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Tab 2: 5-Stage Pipeline Laboratory */}
      {mainTab === 'pipeline' && (
        <div className="space-y-4">
          <PipelineLaboratory />
        </div>
      )}

      {/* Main Tab 3: Execution Trace & Architecture Stats */}
      {mainTab === 'trace' && (
        <div className="space-y-4">
          <ExecutionTracePanel />
        </div>
      )}
    </div>
  );
};
