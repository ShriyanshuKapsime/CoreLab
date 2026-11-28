import React from 'react';
import type { WorkedExample } from '../../types/curriculum.types';

interface LessonWorkedExamplesProps {
  examples: WorkedExample[];
}

export const LessonWorkedExamples: React.FC<LessonWorkedExamplesProps> = ({ examples }) => {
  if (!examples || examples.length === 0) return null;

  return (
    <div className="mb-8">
      <div className="flex items-center gap-2 mb-4">
        <span className="w-5 h-5 rounded bg-amber-950 border border-amber-500/40 text-amber-400 font-mono text-[10px] font-bold flex items-center justify-center">
          EX
        </span>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
          Worked Architectural Examples
        </h3>
      </div>

      <div className="space-y-4">
        {examples.map((ex, idx) => (
          <div key={idx} className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 shadow-sm">
            <h4 className="text-sm sm:text-base font-bold text-white mb-2 flex items-center gap-2">
              <span className="px-2 py-0.5 text-[11px] rounded bg-amber-950 border border-amber-600/50 text-amber-300 font-mono">
                Example {idx + 1}
              </span>
              <span>{ex.title}</span>
            </h4>

            {/* Problem Statement */}
            <div className="bg-[#0B0F19] p-3 rounded-lg border border-[#1E293B] text-xs sm:text-sm text-slate-200 font-medium mb-3">
              <span className="text-amber-400 font-bold block text-[11px] uppercase mb-0.5">Problem Statement</span>
              {ex.problem}
            </div>

            {/* Step by Step Breakdown */}
            <div className="space-y-1.5 mb-3">
              <span className="text-[11px] uppercase font-bold text-slate-400 block mb-1">
                Step-by-Step Derivation:
              </span>
              {ex.steps.map((step, sIdx) => (
                <div key={sIdx} className="flex items-start gap-2 text-xs text-slate-300 pl-2">
                  <span className="font-mono text-emerald-400 font-bold text-xs select-none">
                    {sIdx + 1}.
                  </span>
                  <span>{step}</span>
                </div>
              ))}
            </div>

            {/* Final Solution */}
            <div className="bg-[#064E3B]/30 border border-emerald-500/40 p-3 rounded-lg text-xs sm:text-sm text-emerald-200">
              <span className="font-bold text-emerald-400 text-[11px] uppercase block mb-0.5">
                Conclusion / Solution:
              </span>
              {ex.solution}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
