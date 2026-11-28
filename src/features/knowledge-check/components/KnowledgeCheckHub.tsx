import React, { useState } from 'react';
import { 
  BookOpen, 
  ChevronRight,
  Cpu, 
  Database, 
  Layers, 
  Play, 
  Sliders, 
  Zap,
  Target
} from 'lucide-react';
import { useAssessmentStore } from '../../../store/assessmentStore';
import { TOPICS_METADATA, ASSESSMENT_QUESTIONS } from '../data/assessmentQuestions';
import type { AssessmentTopic } from '../types/assessment.types';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const KnowledgeCheckHub: React.FC = () => {
  usePageTour('knowledge-check');
  const { startQuiz, history, resetAssessmentHistory } = useAssessmentStore();
  const [instantFeedbackDefault, setInstantFeedbackDefault] = useState(false);

  // Compute analytics from history
  const totalQuizzes = history.length;
  const totalQuestionsAnswered = history.reduce((sum, r) => sum + r.totalQuestions, 0);
  const totalCorrectAnswered = history.reduce((sum, r) => sum + r.correctCount, 0);
  const overallAccuracy = totalQuestionsAnswered > 0 
    ? Math.round((totalCorrectAnswered / totalQuestionsAnswered) * 100) 
    : 0;

  const topicsList: AssessmentTopic[] = [
    'fundamentals',
    'arithmetic',
    'datapath',
    'assembly',
    'memory',
    'pipelining'
  ];

  const getTopicIcon = (topic: AssessmentTopic) => {
    switch (topic) {
      case 'fundamentals':
        return <Cpu className="w-5 h-5 text-emerald-400" />;
      case 'arithmetic':
        return <Zap className="w-5 h-5 text-sky-400" />;
      case 'datapath':
        return <Sliders className="w-5 h-5 text-teal-400" />;
      case 'assembly':
        return <BookOpen className="w-5 h-5 text-indigo-400" />;
      case 'memory':
        return <Database className="w-5 h-5 text-amber-400" />;
      case 'pipelining':
        return <Layers className="w-5 h-5 text-purple-400" />;
    }
  };

  const getTopicStats = (topic: AssessmentTopic) => {
    let attempted = 0;
    let correct = 0;
    history.forEach(res => {
      const tb = res.topicBreakdown[topic];
      if (tb) {
        attempted += tb.total;
        correct += tb.correct;
      }
    });
    return {
      attempted,
      accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : null
    };
  };

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-8 text-slate-100">
      {/* Hero Header */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="max-w-3xl relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
              <Target className="w-3.5 h-3.5 text-slate-400" />
              <span>Interactive Assessment Centre</span>
            </div>
            <TourReplayButton tourId="knowledge-check" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            CoreLab Knowledge Check
          </h1>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Test your understanding across every topic in Computer Organisation and Architecture.
            Solve multiple-choice challenges, predict assembly outputs, trace micro-operations in RTL,
            and diagnose memory and pipelining hazards.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4" data-tour="quiz-controls">
            <button
              onClick={() => startQuiz({ mode: 'comprehensive', questionCount: 18, instantFeedback: instantFeedbackDefault })}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-white text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Launch Full-Length Exam (18 Questions)</span>
            </button>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={instantFeedbackDefault}
                onChange={e => setInstantFeedbackDefault(e.target.checked)}
                className="rounded bg-[#1E293B] border-slate-700 text-slate-400 focus:ring-0"
              />
              <span>Enable Practice Mode (instant explanations during quiz)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Progress & Analytics Bar */}
      <div data-tour="quiz-stats" className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 shadow-sm">
          <div className="text-xs font-mono text-slate-400">Total Assessments</div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100 mt-1">
            {totalQuizzes}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Sessions completed</div>
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 shadow-sm">
          <div className="text-xs font-mono text-slate-400">Questions Solved</div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-slate-100 mt-1">
            {totalQuestionsAnswered}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{ASSESSMENT_QUESTIONS.length} unique in bank</div>
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 shadow-sm">
          <div className="text-xs font-mono text-slate-400">Global Accuracy</div>
          <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-400 mt-1">
            {totalQuestionsAnswered > 0 ? `${overallAccuracy}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">{totalCorrectAnswered} correct answers</div>
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono text-slate-400">Curriculum Scope</div>
            <div className="text-sm font-semibold text-sky-400 mt-1">
              Modules 01 to 06
            </div>
          </div>
          {totalQuizzes > 0 && (
            <button
              onClick={resetAssessmentHistory}
              className="text-[10px] text-slate-500 hover:text-rose-400 transition-colors text-left"
            >
              Reset score history
            </button>
          )}
        </div>
      </div>

      {/* SECTION 1: DIFFICULTY SPRINTS */}
      <div data-tour="quiz-presets" className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Difficulty Sprints
          </h2>
          <p className="text-xs text-slate-400">
            Test yourself against specific academic challenge tiers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Beginner Sprint */}
          <div className="bg-[#111827] border border-[#1F2937] hover:border-slate-500/50 rounded-xl p-5 shadow-sm transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Beginner
                </span>
                <span className="text-xs font-mono text-slate-400">12 Questions</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-100 mb-1">
                Foundational Principles
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Architecture vs organisation, two's complement, registers, addressing modes, and RISC pipeline stages.
              </p>
            </div>
            <button
              onClick={() => startQuiz({ mode: 'difficulty', difficulty: 'Beginner', instantFeedback: instantFeedbackDefault })}
              className="w-full py-2 bg-[#1E293B] hover:bg-slate-700 hover:text-white text-slate-200 text-xs font-bold rounded-lg border border-[#334155] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Beginner Sprint</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Intermediate Sprint */}
          <div className="bg-[#111827] border border-[#1F2937] hover:border-sky-500/40 rounded-xl p-5 shadow-sm transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-950 text-sky-400 border border-sky-500/40">
                  Intermediate
                </span>
                <span className="text-xs font-mono text-slate-400">12 Questions</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-100 mb-1">
                Datapath & Micro-Operations
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                CPU Performance Equation, unsigned carry flags, single-bus RTL transfers, and cache address bitfield slicing.
              </p>
            </div>
            <button
              onClick={() => startQuiz({ mode: 'difficulty', difficulty: 'Intermediate', instantFeedback: instantFeedbackDefault })}
              className="w-full py-2 bg-[#1E293B] hover:bg-sky-600 hover:text-slate-950 text-slate-200 text-xs font-bold rounded-lg border border-[#334155] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Intermediate Sprint</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Advanced Sprint */}
          <div className="bg-[#111827] border border-[#1F2937] hover:border-purple-500/40 rounded-xl p-5 shadow-sm transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-950 text-purple-400 border border-purple-500/40">
                  Advanced
                </span>
                <span className="text-xs font-mono text-slate-400">12 Questions</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-100 mb-1">
                Pipelining & Microarchitecture
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Signed Two's complement overflow, tri-state bus gating, load-use bubbles, and 2-bit branch prediction FSMs.
              </p>
            </div>
            <button
              onClick={() => startQuiz({ mode: 'difficulty', difficulty: 'Advanced', instantFeedback: instantFeedbackDefault })}
              className="w-full py-2 bg-[#1E293B] hover:bg-purple-600 hover:text-slate-950 text-slate-200 text-xs font-bold rounded-lg border border-[#334155] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Start Advanced Sprint</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 2: TOPIC MASTERY QUIZZES */}
      <div className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-100">
            Topic-Wise Mastery Quizzes
          </h2>
          <p className="text-xs text-slate-400">
            Target specific modules aligned with your textbook curriculum.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topicsList.map(topicKey => {
            const meta = TOPICS_METADATA[topicKey];
            const stats = getTopicStats(topicKey);

            return (
              <div
                key={topicKey}
                className="bg-[#111827] border border-[#1F2937] hover:border-slate-600 rounded-xl p-5 shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-9 h-9 rounded-lg bg-[#18202F] border border-[#334155] flex items-center justify-center">
                      {getTopicIcon(topicKey)}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 bg-[#18202F] px-2 py-0.5 rounded border border-[#334155]">
                      Module 0{meta.relatedModuleNumber}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-100 mb-1">
                    {meta.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {meta.description}
                  </p>

                  {stats.attempted > 0 && (
                    <div className="mb-3 text-[11px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-2 py-1 rounded">
                      Accuracy: {stats.accuracy}% ({stats.attempted} attempts)
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#1F2937] flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">
                    6 Technical Questions
                  </span>
                  <button
                    onClick={() => startQuiz({ mode: 'topic', topic: topicKey, instantFeedback: instantFeedbackDefault })}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                  >
                    <span>Practice Topic</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
