import React from 'react';
import { Check } from 'lucide-react';
import type { Lesson, CurriculumModule } from '../../types/curriculum.types';
import { useLearnStore } from '../../../../store/learnStore';

interface LessonHeaderProps {
  module: CurriculumModule;
  lesson: Lesson;
}

export const LessonHeader: React.FC<LessonHeaderProps> = ({ module, lesson }) => {
  const { isLessonCompleted, completedLessonIds, toggleLessonCompleted } = useLearnStore();
  const completed =
    typeof isLessonCompleted === 'function'
      ? isLessonCompleted(lesson.id)
      : completedLessonIds?.includes(lesson.id) ?? false;

  return (
    <div className="border-b border-[#1F2937] pb-6 mb-6">
      {/* Top badges and completion toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md bg-emerald-950/80 border border-emerald-500/50 text-emerald-300">
            Module {module.number}
          </span>
          <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#1F2937] text-slate-300">
            Lesson {lesson.lessonNumber} of {module.lessons.length}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <span>Duration:</span> {lesson.estimatedTime}
          </span>
          <span
            className={`px-2 py-0.5 text-[11px] font-semibold rounded ${
              lesson.difficulty === 'Beginner'
                ? 'bg-emerald-950/50 text-emerald-400'
                : lesson.difficulty === 'Intermediate'
                ? 'bg-sky-950/50 text-sky-400'
                : 'bg-purple-950/50 text-purple-400'
            }`}
          >
            {lesson.difficulty}
          </span>
        </div>

        {/* Mark Completed Button */}
        <button
          onClick={() => toggleLessonCompleted(lesson.id)}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer shrink-0 shadow-sm ${
            completed
              ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-emerald-950/50'
              : 'bg-[#1E293B] hover:bg-[#334155] text-slate-200 border border-[#334155]'
          }`}
        >
          {completed ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <span className="w-3.5 h-3.5 rounded-full border border-slate-400 inline-block" />
              <span>Mark as Completed</span>
            </>
          )}
        </button>
      </div>

      {/* Main Title */}
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
        {lesson.title}
      </h1>
      <p className="text-sm text-slate-400 mt-1.5 font-medium">{module.title} — {module.subtitle}</p>
    </div>
  );
};
