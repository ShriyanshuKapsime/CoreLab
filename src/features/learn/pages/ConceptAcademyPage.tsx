import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import { useLearnStore } from '../../../store/learnStore';
import {
  getAllModules,
  getLessonById,
  getNextAndPrevLesson,
  getModuleProgress
} from '../data/curriculumData';
import { LessonHeader } from '../components/academy/LessonHeader';
import { LessonObjectives } from '../components/academy/LessonObjectives';
import { LessonTheoryView } from '../components/academy/LessonTheoryView';
import { LessonWorkedExamples } from '../components/academy/LessonWorkedExamples';
import { LessonSummaryView } from '../components/academy/LessonSummaryView';
import { LessonQuizView } from '../components/academy/LessonQuizView';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const ConceptAcademyPage: React.FC = () => {
  usePageTour('concept-academy');
  const {
    currentModuleId,
    currentLessonId,
    completedLessonIds,
    setCurrentLesson,
    setActiveArea,
    isLessonCompleted,
    toggleLessonCompleted
  } = useLearnStore();

  const allModules = getAllModules();

  // Collapsed state for sidebar modules (current module open by default)
  const [openModules, setOpenModules] = useState<Record<string, boolean>>({
    [currentModuleId]: true
  });

  const [sidebarOpenMobile, setSidebarOpenMobile] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'theory' | 'examples' | 'quiz' | 'all'>('theory');

  useEffect(() => {
    setOpenModules((prev) => ({ ...prev, [currentModuleId]: true }));
    setActiveTab('theory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentModuleId, currentLessonId]);

  const toggleModuleCollapse = (modId: string) => {
    setOpenModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const currentData = getLessonById(currentModuleId, currentLessonId);
  const currentModule = currentData?.module || allModules[0];
  const currentLesson = currentData?.lesson || currentModule.lessons[0];

  const { prev, next } = getNextAndPrevLesson(currentModule.id, currentLesson.id);

  const isLessonDone = (id: string): boolean => {
    if (typeof isLessonCompleted === 'function') {
      return isLessonCompleted(id);
    }
    return completedLessonIds?.includes(id) ?? false;
  };

  const handleSelectLesson = (moduleId: string, lessonId: string) => {
    setCurrentLesson(moduleId, lessonId);
    setSidebarOpenMobile(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0D14] text-slate-100 flex flex-col">
      {/* Top Breadcrumb & Action Bar */}
      <header className="sticky top-0 z-20 bg-[#0F141F]/90 backdrop-blur-md border-b border-[#1F2937] px-3 sm:px-4 py-2 sm:py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-slate-400 min-w-0 flex-1">
            <button
              onClick={() => setActiveArea('landing')}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded bg-[#161F2E] hover:bg-[#1E293B] text-slate-200 transition-colors font-medium shrink-0 cursor-pointer"
              title="Return to Learn Hub"
            >
              <span>←</span>
              <span className="hidden sm:inline">Learn Hub</span>
              <span className="sm:hidden">Hub</span>
            </button>
            <span className="text-slate-600 shrink-0">/</span>
            <span className="font-semibold text-slate-300 hidden md:inline shrink-0">Concept Academy</span>
            <span className="text-slate-600 hidden md:inline shrink-0">/</span>
            <span className="text-emerald-400 font-semibold truncate text-[11px] sm:text-xs">
              Mod {currentModule.number}: {currentLesson.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <TourReplayButton tourId="concept-academy" label="Lesson Tour" />
            {/* Mobile Sidebar Toggle Button */}
            <button
              onClick={() => setSidebarOpenMobile(!sidebarOpenMobile)}
              className="lg:hidden px-2.5 py-1.5 text-xs rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 hover:text-white hover:bg-emerald-900 font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm active:scale-95 transition-all"
              aria-label="Toggle Curriculum Outline"
            >
              <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>{sidebarOpenMobile ? 'Close' : 'Curriculum'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout Container */}
      <div className="max-w-7xl mx-auto w-full flex-1 flex">
        {/* Mobile Backdrop Overlay */}
        {sidebarOpenMobile && (
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 lg:hidden animate-in fade-in duration-150"
            onClick={() => setSidebarOpenMobile(false)}
          />
        )}

        {/* Left Curriculum Sidebar */}
        <aside
          data-tour="academy-sidebar-nav"
          className={`fixed lg:sticky top-0 lg:top-14 left-0 z-50 lg:z-20 w-80 max-w-[85vw] h-screen lg:h-[calc(100vh-56px)] bg-[#0B0F19] border-r border-[#1F2937] flex flex-col shrink-0 transition-transform duration-200 shadow-2xl lg:shadow-none ${
            sidebarOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Sidebar Header */}
          <div className="p-3.5 sm:p-4 border-b border-[#1F2937] flex items-center justify-between bg-[#0F141F]">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Curriculum Syllabus
              </h2>
              <span className="text-[11px] text-slate-400">
                6 Academic Modules • 57 Lessons
              </span>
            </div>
            <button
              onClick={() => setSidebarOpenMobile(false)}
              className="lg:hidden p-1.5 rounded-lg bg-[#161F2E] text-slate-400 hover:text-white border border-[#334155] cursor-pointer"
              aria-label="Close sidebar"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
            <span className="hidden lg:inline px-2 py-0.5 text-[10px] font-bold rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300">
              Undergraduate
            </span>
          </div>

          {/* Module & Lesson Accordion Tree */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {allModules.map((mod) => {
              const progress = getModuleProgress(mod.id, completedLessonIds);
              const isOpen = openModules[mod.id] || false;
              const isCurrentModule = mod.id === currentModule.id;

              return (
                <div
                  key={mod.id}
                  className={`border rounded-xl overflow-hidden transition-all ${
                    isCurrentModule ? 'border-slate-700 bg-[#111827]/70' : 'border-[#1F2937] bg-[#0E131F]/50'
                  }`}
                >
                  {/* Module Accordion Header */}
                  <button
                    onClick={() => toggleModuleCollapse(mod.id)}
                    className="w-full text-left p-3 flex items-center justify-between gap-2 hover:bg-[#161F2E] transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xs font-mono font-bold text-emerald-400 shrink-0">
                        0{mod.number}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-200 block truncate">
                          {mod.title}
                        </span>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-slate-400">
                            {progress.completedLessons}/{progress.totalLessons}
                          </span>
                          <div className="w-16 h-1 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-400 transition-all"
                              style={{ width: `${progress.completionPercentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <span className="text-xs text-slate-400 shrink-0 select-none">
                      {isOpen ? '▾' : '▸'}
                    </span>
                  </button>

                  {/* Lessons List inside Module */}
                  {isOpen && (
                    <div className="border-t border-[#1F2937] py-1 bg-[#090D15]">
                      {mod.lessons.map((les) => {
                        const isCurrentLesson = les.id === currentLesson.id;
                        const completed = isLessonDone(les.id);

                        return (
                          <button
                            key={les.id}
                            onClick={() => handleSelectLesson(mod.id, les.id)}
                            className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-all ${
                              isCurrentLesson
                                ? 'bg-emerald-950/70 text-emerald-300 font-semibold border-l-2 border-emerald-400'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-[#111827]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                                  completed
                                    ? 'bg-emerald-500 text-slate-950 font-bold'
                                    : 'border border-slate-600'
                                }`}
                              >
                                {completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                              </span>
                              <span className="truncate">
                                {les.lessonNumber}. {les.title}
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-slate-500 shrink-0">
                              {les.estimatedTime}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Lesson Content Area */}
        <main className="flex-1 p-4 sm:p-8 max-w-4xl mx-auto overflow-y-auto" data-tour="lesson-content-area">
          {/* Header */}
          <LessonHeader module={currentModule} lesson={currentLesson} />

          {/* Section Navigation Tabs (Compact on mobile so no tabs get cut off) */}
          <div className="flex items-center justify-between border-b border-[#1F2937] mb-6 pb-2 overflow-x-auto scrollbar-none gap-2" data-tour="lesson-tabs">
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('theory')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'theory'
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#161F2E]'
                }`}
              >
                <span className="hidden sm:inline">Theory &amp; Visuals</span>
                <span className="sm:hidden">Theory</span>
              </button>

              <button
                onClick={() => setActiveTab('examples')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'examples'
                    ? 'bg-sky-950/80 text-sky-300 border border-sky-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#161F2E]'
                }`}
              >
                <span className="hidden sm:inline">Worked Examples</span>
                <span className="sm:hidden">Examples</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    activeTab === 'examples'
                      ? 'bg-sky-900/80 text-sky-200'
                      : 'bg-[#1E293B] text-slate-400'
                  }`}
                >
                  {currentLesson.workedExamples.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'quiz'
                    ? 'bg-purple-950/80 text-purple-300 border border-purple-500/50 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#161F2E]'
                }`}
              >
                <span className="hidden sm:inline">Summary &amp; Quiz</span>
                <span className="sm:hidden">Quiz</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                    activeTab === 'quiz'
                      ? 'bg-purple-900/80 text-purple-200'
                      : 'bg-[#1E293B] text-slate-400'
                  }`}
                >
                  {currentLesson.quiz.length} Qs
                </span>
              </button>
            </div>

            <button
              onClick={() => setActiveTab(activeTab === 'all' ? 'theory' : 'all')}
              className={`text-[11px] px-2.5 py-1 rounded transition-colors hidden md:inline-block font-mono cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-800 text-emerald-400 font-bold border border-slate-700'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {activeTab === 'all' ? 'Continuous View' : 'View Full Lesson'}
            </button>
          </div>

          {/* TAB 1: Theory & Architecture */}
          {(activeTab === 'theory' || activeTab === 'all') && (
            <div>
              <LessonObjectives objectives={currentLesson.objectives} />

              <LessonTheoryView
                introduction={currentLesson.theory.introduction}
                sections={currentLesson.theory.sections}
                diagramType={currentLesson.diagramType}
                interactiveDemoType={currentLesson.interactiveDemoType}
              />

              {activeTab === 'theory' && (
                <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6">
                  <div>
                    <span className="text-xs font-bold text-white block">Next in this lesson:</span>
                    <span className="text-xs text-slate-400">
                      Explore {currentLesson.workedExamples.length} step-by-step worked calculations and architectural traces.
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('examples');
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <span>Worked Examples ({currentLesson.workedExamples.length})</span>
                    <span>→</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Worked Examples */}
          {(activeTab === 'examples' || activeTab === 'all') && (
            <div>
              <LessonWorkedExamples examples={currentLesson.workedExamples} />

              {activeTab === 'examples' && (
                <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-6">
                  <div>
                    <span className="text-xs font-bold text-white block">Test your understanding:</span>
                    <span className="text-xs text-slate-400">
                      Review key takeaways, technical terminology, and take the concept check quiz.
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('quiz');
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className="px-4 py-2 rounded-lg bg-purple-500 hover:bg-purple-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    <span>Summary &amp; Quiz ({currentLesson.quiz.length} Qs)</span>
                    <span>→</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Summary & Concept Mastery Quiz */}
          {(activeTab === 'quiz' || activeTab === 'all') && (
            <div>
              <LessonSummaryView summary={currentLesson.summary} />
              <LessonQuizView questions={currentLesson.quiz} />
            </div>
          )}

          {/* Bottom Navigation Bar */}
          <div className="border-t border-[#1F2937] pt-5 sm:pt-6 mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3" data-tour="lesson-bottom-nav">
            {/* Prev Button */}
            {prev ? (
              <button
                onClick={() => handleSelectLesson(prev.moduleId, prev.lessonId)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg bg-[#161F2E] hover:bg-[#1E293B] text-slate-200 text-xs font-semibold border border-[#334155] transition-colors cursor-pointer"
              >
                <span>← Previous</span>
                <span className="text-slate-400 hidden sm:inline">({prev.title})</span>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {/* Toggle Complete */}
            <button
              onClick={() => toggleLessonCompleted(currentLesson.id)}
              className="px-4 py-2.5 sm:py-2 rounded-lg text-xs font-bold bg-[#1E293B] hover:bg-[#334155] text-slate-200 border border-[#475569] transition-colors cursor-pointer text-center"
            >
              {isLessonDone(currentLesson.id) ? 'Mark as Incomplete' : 'Mark Lesson Completed'}
            </button>

            {/* Next Button */}
            {next ? (
              <button
                onClick={() => handleSelectLesson(next.moduleId, next.lessonId)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-all shadow-md shadow-emerald-950/60 cursor-pointer"
              >
                <span>Next Lesson →</span>
                <span className="opacity-80 hidden sm:inline">({next.title})</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveArea('landing')}
                className="px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer shadow-md shadow-emerald-950/60 text-center"
              >
                Complete Course &amp; Return to Hub
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
