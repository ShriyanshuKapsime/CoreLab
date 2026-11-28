import React from 'react';
import type { TheorySection, DiagramType, InteractiveDemoType } from '../../types/curriculum.types';
import { DiagramRenderer } from './VisualDiagrams/DiagramRenderer';
import { DemoRenderer } from './InteractiveDemos/DemoRenderer';

interface LessonTheoryViewProps {
  introduction: string;
  sections: TheorySection[];
  diagramType?: DiagramType;
  interactiveDemoType?: InteractiveDemoType;
}

export const LessonTheoryView: React.FC<LessonTheoryViewProps> = ({
  introduction,
  sections,
  diagramType,
  interactiveDemoType
}) => {
  return (
    <div className="space-y-8 mb-8">
      {/* Introduction paragraph */}
      <div className="text-sm sm:text-base text-slate-300 leading-relaxed bg-[#161F2E]/40 border-l-4 border-emerald-500 p-4 rounded-r-lg font-normal">
        {introduction}
      </div>

      {/* Visual Diagram if specified */}
      {diagramType && (
        <figure className="border border-[#1F2937] rounded-xl overflow-hidden bg-[#0B0F19] shadow-sm">
          <figcaption className="px-4 py-2.5 bg-[#111827] border-b border-[#1F2937] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span>Architectural Concept Diagram</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Hardware Schematic</span>
          </figcaption>
          <div className="p-2 sm:p-4 flex items-center justify-center">
            <DiagramRenderer diagramType={diagramType} />
          </div>
        </figure>
      )}

      {/* Interactive Demo if specified */}
      {interactiveDemoType && (
        <div className="border border-[#1F2937] rounded-xl overflow-hidden bg-[#0B0F19] shadow-sm">
          <div className="px-4 py-2.5 bg-[#111827] border-b border-[#1F2937] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Hands-On Interactive Laboratory</span>
            </span>
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest">Live Exploration</span>
          </div>
          <div className="p-3 sm:p-4">
            <DemoRenderer demoType={interactiveDemoType} />
          </div>
        </div>
      )}

      {/* Theory Sections */}
      <div className="space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm">
            <h3 className="text-base sm:text-lg font-bold text-white mb-3 tracking-tight flex items-center gap-2">
              <span className="text-emerald-400 text-sm font-mono">§</span>
              <span>{section.title}</span>
            </h3>

            {/* Content lines */}
            <div className="text-xs sm:text-sm text-slate-300 leading-relaxed space-y-2 whitespace-pre-line font-normal">
              {section.content}
            </div>

            {/* Optional Callout / Note */}
            {section.callout && (
              <div
                className={`mt-4 p-3.5 rounded-lg border text-xs sm:text-sm flex items-start gap-3 ${
                  section.callout.type === 'tip'
                    ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                    : section.callout.type === 'warning'
                    ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                    : 'bg-sky-950/40 border-sky-500/40 text-sky-200'
                }`}
              >
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/40 border border-current select-none shrink-0 mt-0.5">
                  {section.callout.type === 'tip' ? 'TIP' : section.callout.type === 'warning' ? 'WARN' : 'NOTE'}
                </span>
                <div>
                  <strong className="font-bold block mb-0.5">{section.callout.title}</strong>
                  <span>{section.callout.text}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
