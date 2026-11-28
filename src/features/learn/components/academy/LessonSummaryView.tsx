import React from 'react';
import { Check } from 'lucide-react';
import type { LessonSummary } from '../../types/curriculum.types';

interface LessonSummaryViewProps {
  summary: LessonSummary;
}

export const LessonSummaryView: React.FC<LessonSummaryViewProps> = ({ summary }) => {
  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 mb-8 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-5 h-5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono text-[10px] font-bold flex items-center justify-center">
          REV
        </span>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
          Lesson Summary &amp; Key Takeaways
        </h3>
      </div>

      {/* Key Takeaways */}
      <div className="space-y-2 mb-6">
        {summary.keyTakeaways.map((item, idx) => (
          <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
            <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 stroke-[2.5]" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      {/* Terminology Glossary */}
      {summary.terminology && summary.terminology.length > 0 && (
        <div className="border-t border-[#1F2937] pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Core Academic Terminology
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {summary.terminology.map((term, tIdx) => (
              <div key={tIdx} className="bg-[#0B0F19] p-3 rounded-lg border border-[#1E293B]">
                <span className="text-xs font-bold text-emerald-400 block mb-1">{term.term}</span>
                <span className="text-[11px] text-slate-400 leading-normal block">{term.definition}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
