import React from 'react';
import { useLearnStore } from '../../../store/learnStore';
import {
  getAllModules,
  getOverallProgress,
  getModuleProgress
} from '../data/curriculumData';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const LearnLandingPage: React.FC = () => {
  usePageTour('learn-landing');
  const {
    completedLessonIds,
    lastStudiedLessonId,
    setActiveArea,
    setCurrentLesson,
    setSelectedExplorerComponent
  } = useLearnStore();

  const allModules = getAllModules();
  const overall = getOverallProgress(completedLessonIds, lastStudiedLessonId);

  const handleOpenModule = (moduleId: string, firstLessonId: string) => {
    // If there's an uncompleted lesson in this module, pick it
    const mod = allModules.find((m) => m.id === moduleId);
    const uncompleted = mod?.lessons.find((l) => !completedLessonIds.includes(l.id));
    const targetLessonId = uncompleted ? uncompleted.id : firstLessonId;

    setCurrentLesson(moduleId, targetLessonId);
    setActiveArea('academy');
  };

  const handlePrimaryAction = () => {
    if (overall.nextLessonToStudy) {
      setCurrentLesson(overall.nextLessonToStudy.moduleId, overall.nextLessonToStudy.lessonId);
    } else {
      setCurrentLesson(allModules[0].id, allModules[0].lessons[0].id);
    }
    setActiveArea('academy');
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* COMPACT & ELEGANT HEADER WITH INTEGRATED PROGRESS */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-5" data-tour="learn-header">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                CoreLab Learning Centre
              </span>
              <TourReplayButton tourId="learn-landing" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Computer Organisation &amp; Architecture
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
              Textbook-rigorous curriculum and interactive 3D hardware laboratory exploring digital processors.
            </p>
          </div>

          {/* Single, Focused Progress Card & Primary CTA */}
          <div className="bg-[#0B0F19] border border-[#1E293B] rounded-lg p-4 shrink-0 md:w-72">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-400">Overall Progress</span>
              <span className="font-mono font-bold text-slate-200">
                {overall.overallPercentage}%
              </span>
            </div>

            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-gradient-to-r from-slate-500 via-slate-400 to-slate-200 transition-all duration-300"
                style={{ width: `${overall.overallPercentage}%` }}
              />
            </div>

            <div className="text-[11px] text-slate-400 mb-3">
              {overall.completedLessons} of {overall.totalLessons} lessons completed
            </div>

            {/* Single Unified Primary CTA Button */}
            <button
              onClick={handlePrimaryAction}
              className="w-full py-2 px-3.5 rounded-lg bg-slate-100 hover:bg-white text-slate-950 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>
                {overall.completedLessons === 0
                  ? 'Start Course →'
                  : overall.overallPercentage === 100
                  ? 'Review All Modules →'
                  : 'Continue Learning →'}
              </span>
            </button>
            {overall.nextLessonToStudy && (
              <span className="text-[10px] text-slate-500 text-center block mt-1.5 truncate">
                Next: {overall.nextLessonToStudy.title}
              </span>
            )}
          </div>
        </div>

        {/* TWO PRIMARY LEARNING TRACKS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Track 1: Concept Academy Card */}
          <div
            onClick={() => setActiveArea('academy')}
            data-tour="track-academy"
            className="group bg-[#111827] border border-[#1F2937] hover:border-slate-500/70 rounded-xl p-3.5 sm:p-5 cursor-pointer transition-all hover:bg-[#151D2D] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Track 01 • Theory &amp; Concepts
                </span>
                <span className="text-xs text-slate-400">6 Modules • 57 Lessons</span>
              </div>
              <h2 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                Concept Academy
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Textbook-structured curriculum covering digital logic, instruction formats, memory hierarchies, and 5-stage RISC pipelining.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1F2937] flex items-center justify-between text-xs">
              <span className="text-slate-400">Interactive Circuit Demos &amp; MCQs</span>
              <span className="font-semibold text-slate-300 group-hover:text-white group-hover:translate-x-1 transition-all">
                Browse Syllabus Below ↓
              </span>
            </div>
          </div>

          {/* Track 2: Component Explorer Card */}
          <div
            onClick={() => {
              setSelectedExplorerComponent(null);
              setActiveArea('explorer');
            }}
            data-tour="track-explorer"
            className="group bg-[#111827] border border-[#1F2937] hover:border-slate-500/70 rounded-xl p-3.5 sm:p-5 cursor-pointer transition-all hover:bg-[#151D2D] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Track 02 • Hardware Lab
                </span>
                <span className="text-xs text-slate-400">15 Units • WebGL 3D</span>
              </div>
              <h2 className="text-lg font-bold text-white group-hover:text-slate-200 transition-colors">
                Component Explorer
              </h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Inspect 15 CPU functional units in 360° interactive 3D with package specs, gate-level diagrams, and execution timing.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-[#1F2937] flex items-center justify-between text-xs">
              <span className="text-slate-400">ALU, Registers, RAM, Buses</span>
              <span className="font-semibold text-slate-300 group-hover:text-white group-hover:translate-x-1 transition-all">
                Launch 3D Explorer →
              </span>
            </div>
          </div>
        </div>

        {/* CURRICULUM SYLLABUS: 6 CLEAN MODULE CARDS */}
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono">
              Concept Academy Syllabus
            </h2>
            <span className="text-xs text-slate-400">Click any module to begin</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-tour="syllabus-grid">
            {allModules.map((mod) => {
              const stats = getModuleProgress(mod.id, completedLessonIds);

              return (
                <div
                  key={mod.id}
                  onClick={() => handleOpenModule(mod.id, mod.lessons[0].id)}
                  className="group bg-[#111827] border border-[#1F2937] hover:border-slate-500 rounded-xl p-3.5 sm:p-5 flex flex-col justify-between cursor-pointer transition-all hover:bg-[#151D2D] hover:shadow-lg hover:shadow-black/30"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        MODULE 0{mod.number}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {mod.estimatedHours}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[9px] font-semibold rounded ${
                            mod.difficulty === 'Beginner'
                              ? 'bg-slate-800 text-slate-300 border border-slate-700'
                              : mod.difficulty === 'Intermediate'
                              ? 'bg-sky-950/60 text-sky-300 border border-sky-800/40'
                              : 'bg-purple-950/60 text-purple-300 border border-purple-800/40'
                          }`}
                        >
                          {mod.difficulty}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-slate-200 transition-colors tracking-tight">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                      {mod.description}
                    </p>
                  </div>

                  {/* Clean progress indicator */}
                  <div className="mt-4 pt-3 border-t border-[#1F2937]">
                    <div className="flex justify-between items-center text-xs text-slate-400 mb-1.5">
                      <span className="text-[11px]">
                        {stats.completedLessons} of {stats.totalLessons} lessons
                      </span>
                      <span className="font-mono font-bold text-slate-200 text-xs">
                        {stats.completionPercentage}%
                      </span>
                    </div>

                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mb-2.5">
                      <div
                        className="h-full bg-gradient-to-r from-slate-500 to-slate-300 transition-all duration-300"
                        style={{ width: `${stats.completionPercentage}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-end">
                      <span className="text-xs font-medium text-slate-300 group-hover:text-white group-hover:translate-x-1 transition-all flex items-center gap-1">
                        <span>
                          {stats.completedLessons === 0
                            ? 'Start Module'
                            : stats.isFullyCompleted
                            ? 'Review Module'
                            : 'Continue Module'}
                        </span>
                        <span>→</span>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ACADEMIC FOUNDATION FOOTNOTE */}
        <div className="border-t border-[#1F2937] pt-4 text-center text-xs text-slate-400">
          Academic curriculum aligned with standard university Computer Science curricula: David Patterson &amp; John Hennessy, William Stallings, and David &amp; Sarah Harris.
        </div>
      </div>
    </div>
  );
};
