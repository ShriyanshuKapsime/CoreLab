import React from 'react';
import type { ComponentExplorerItem } from '../../data/componentExplorerData';
import { Chip3DViewer } from '../../../../components/3d/Chip3DViewer';
import type { CPUStateSnapshot } from '../../../../cpu/types/cpu.types';

interface ComponentDetailedViewProps {
  component: ComponentExplorerItem;
  onBack: () => void;
  onSelectComponent: (comp: ComponentExplorerItem) => void;
  allComponents: ComponentExplorerItem[];
}

const DEFAULT_EXPLORER_SNAPSHOT: CPUStateSnapshot = {
  registers: { PC: 0, IR: 0x24, ACC: 42, R0: 18, R1: 24, R2: 0, R3: 0, MAR: 0x20, MDR: 42 },
  irString: 'ADD R0, R1',
  flags: { zero: false, carry: false, negative: false, overflow: false },
  stage: 'EXECUTE',
  memory: new Array(256).fill(0),
  isHalted: false,
  cycleCount: 12,
  instructionCount: 3,
  activeComponents: [],
  activeBuses: [],
  lastError: null,
  microStep: null
};

export const ComponentDetailedView: React.FC<ComponentDetailedViewProps> = ({
  component,
  onBack,
  onSelectComponent,
  allComponents
}) => {
  return (
    <div className="space-y-6">
      {/* Navigation & Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-2"
          >
            <span>←</span>
            <span>Back to Component Catalog</span>
          </button>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 text-xs font-bold uppercase rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300">
              {component.categoryName}
            </span>
            <span className="px-2.5 py-0.5 text-xs font-mono font-semibold rounded bg-[#1E293B] text-slate-300">
              {component.badge}
            </span>
            <span className="text-xs text-slate-500">• {component.logicalVsPhysical}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 tracking-tight">
            {component.name}
          </h1>
          <p className="text-sm text-slate-400 mt-1">{component.tagline}</p>
        </div>

        {/* Quick Component Switcher */}
        <div className="flex items-center gap-1.5">
          <select
            value={component.id}
            onChange={(e) => {
              const target = allComponents.find((c) => c.id === e.target.value);
              if (target) onSelectComponent(target);
            }}
            className="bg-[#161F2E] border border-[#334155] text-xs text-slate-200 rounded-lg px-3 py-2 font-medium"
          >
            {allComponents.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SECTION 1: INTERACTIVE 3D HARDWARE MODEL */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl overflow-hidden shadow-lg">
        <div className="px-4 py-3 bg-[#0B0F19] border-b border-[#1F2937] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Interactive 3D Hardware Model (WebGL Orbit View)
            </h2>
          </div>
          <span className="text-[11px] text-slate-400">
            Drag to Rotate • Scroll to Zoom
          </span>
        </div>

        <div className="h-[320px] sm:h-[380px] w-full relative bg-[#131924]">
          <Chip3DViewer
            componentId={component.componentKey}
            chipModel={component.badge}
            snapshot={DEFAULT_EXPLORER_SNAPSHOT}
          />
        </div>

        <div className="p-3 bg-[#0E1420] border-t border-[#1F2937] text-xs text-slate-400 flex items-center justify-between">
          <span className="font-mono">Physical Package: {component.physicalPackage}</span>
          <span className="text-emerald-400 font-semibold">3D Model: Active</span>
        </div>
      </div>

      {/* SECTION 2 & 3: SPECIFICATIONS & DATAPATH ROLE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Specifications */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
            <span className="font-mono text-emerald-400">§</span> Key Technical Specifications
          </h3>
          <div className="space-y-2.5">
            {component.specs.map((spec, sIdx) => (
              <div key={sIdx} className="bg-[#0B0F19] p-3 rounded-lg border border-[#1E293B]">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-xs font-bold text-slate-400">{spec.label}</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{spec.value}</span>
                </div>
                {spec.detail && (
                  <span className="text-[11px] text-slate-400 block">{spec.detail}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Datapath Role & Active Phase */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
              <span className="font-mono text-sky-400">§</span> Datapath Placement &amp; Execution Timing
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
              {component.roleInDatapath}
            </p>

            <div className="bg-[#0B0F19] p-3 rounded-lg border border-[#1E293B] mb-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                Active Execution Phase (T-State)
              </span>
              <span className="text-xs font-mono font-bold text-sky-400">
                {component.activePhase}
              </span>
            </div>
          </div>

          {/* Micro-Operations */}
          <div>
            <span className="text-[11px] uppercase font-bold text-slate-400 block mb-1.5">
              Associated Micro-Operations (RTL)
            </span>
            <div className="space-y-1">
              {component.microOpsInvolved.map((op, oIdx) => (
                <div key={oIdx} className="text-xs font-mono text-emerald-300 bg-[#090D15] px-2.5 py-1 rounded border border-[#1E293B]">
                  {op}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4 & 5: HARDWARE ARCHITECTURE & GATE-LEVEL THEORY */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <span className="font-mono text-purple-400">§</span> Hardware Architecture &amp; Silicon Implementation
        </h3>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          {component.hardwareDescription.overview}
        </p>

        {/* Internal blocks */}
        <div className="border-t border-[#1F2937] pt-3">
          <span className="text-xs font-bold text-slate-300 block mb-2">
            Internal Subsystems:
          </span>
          <ul className="space-y-1.5">
            {component.hardwareDescription.internalArchitecture.map((arch, aIdx) => (
              <li key={aIdx} className="text-xs text-slate-300 flex items-start gap-2 pl-2">
                <span className="text-emerald-400 font-bold">▪</span>
                <span>{arch}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Pinout & Interface */}
        <div className="border-t border-[#1F2937] pt-3">
          <span className="text-xs font-bold text-slate-300 block mb-2">
            Pinout &amp; Bus Interface Signals:
          </span>
          <div className="space-y-1.5 font-mono text-xs">
            {component.hardwareDescription.pinoutAndInterface.map((pin, pIdx) => (
              <div key={pIdx} className="bg-[#0B0F19] p-2 rounded border border-[#1E293B] text-slate-300">
                {pin}
              </div>
            ))}
          </div>
        </div>

        {/* Gate-Level Theory */}
        <div className="bg-[#064E3B]/20 border border-emerald-500/40 p-3.5 rounded-lg text-xs sm:text-sm text-emerald-200">
          <strong className="text-emerald-300 block mb-1">Gate-Level Logic Derivation:</strong>
          <span>{component.hardwareDescription.gateLevelTheory}</span>
        </div>
      </div>

      {/* SECTION 6: PEDAGOGICAL INSIGHTS & EXAM TIPS */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <span className="font-mono text-amber-400">§</span> Pedagogical Insights &amp; Exam Preparation
        </h3>

        {/* Common Misconceptions */}
        <div>
          <span className="text-xs font-bold text-rose-400 block mb-2">
            Common Student Misconceptions:
          </span>
          <div className="space-y-2">
            {component.pedagogicalInsights.commonMisconceptions.map((misc, mIdx) => (
              <div key={mIdx} className="bg-rose-950/20 border border-rose-500/30 p-2.5 rounded-lg text-xs text-rose-200">
                {misc}
              </div>
            ))}
          </div>
        </div>

        {/* Practical Importance */}
        <div className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          <strong className="text-slate-200 block mb-1">Real-World Computing Relevance:</strong>
          {component.pedagogicalInsights.practicalImportance}
        </div>

        {/* Exam Tips */}
        <div>
          <span className="text-xs font-bold text-amber-400 block mb-1.5">
            Key Academic Exam Tips:
          </span>
          <ul className="space-y-1">
            {component.pedagogicalInsights.examTips.map((tip, tIdx) => (
              <li key={tIdx} className="text-xs text-amber-200/90 flex items-start gap-2.5 pl-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* SECTION 7: SIMULATOR CONNECTION */}
      <div className="bg-[#161F2E]/60 border border-sky-500/40 rounded-xl p-4 sm:p-5 text-xs sm:text-sm text-sky-200 flex items-start gap-3">
        <span className="font-mono text-xs px-2 py-1 rounded bg-sky-950 border border-sky-500/50 text-sky-300 font-bold shrink-0">
          SIM
        </span>
        <div>
          <strong className="font-bold text-sky-300 block mb-1">
            Experience in CoreLab Simulators:
          </strong>
          <span>{component.simulatorInteractionNotes}</span>
        </div>
      </div>
    </div>
  );
};
