import React from 'react';

interface LessonObjectivesProps {
  objectives: string[];
}

export const LessonObjectives: React.FC<LessonObjectivesProps> = ({ objectives }) => {
  return (
    <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 sm:p-5 mb-8 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <span className="flex items-center justify-center w-5 h-5 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-mono text-[10px] font-bold">
          01
        </span>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
          Learning Objectives
        </h3>
      </div>
      <p className="text-xs text-slate-400 mb-3">
        By the end of this lesson, you will be able to:
      </p>
      <ul className="space-y-2">
        {objectives.map((obj, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
            <span className="text-emerald-400 font-bold text-base leading-none select-none">▸</span>
            <span>{obj}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
