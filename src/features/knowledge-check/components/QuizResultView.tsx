import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowLeft, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  Layers
} from 'lucide-react';
import { useAssessmentStore } from '../../../store/assessmentStore';
import { TOPICS_METADATA } from '../data/assessmentQuestions';
import type { AssessmentTopic } from '../types/assessment.types';

export const QuizResultView: React.FC = () => {
  const { 
    lastResult, 
    questions, 
    retakeQuiz, 
    retakeMissedQuestions, 
    exitToHub 
  } = useAssessmentStore();

  const [filterMode, setFilterMode] = useState<'all' | 'missed' | 'correct'>('all');
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Record<string, boolean>>({});

  if (!lastResult) {
    return (
      <div className="text-center py-12 text-slate-300">
        <p>No assessment result found.</p>
        <button
          onClick={exitToHub}
          className="mt-4 px-4 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-xs font-semibold text-slate-200"
        >
          Return to Hub
        </button>
      </div>
    );
  }

  const missedCount = lastResult.totalQuestions - lastResult.correctCount;
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}m ${secs}s`;
  };

  const getMasteryTier = (pct: number) => {
    if (pct >= 85) return { label: 'Exemplary Mastery', color: 'text-emerald-400', bg: 'bg-emerald-950/70 border-emerald-500/50' };
    if (pct >= 70) return { label: 'Proficient', color: 'text-sky-400', bg: 'bg-sky-950/70 border-sky-500/50' };
    if (pct >= 50) return { label: 'Competent', color: 'text-amber-400', bg: 'bg-amber-950/70 border-amber-500/50' };
    return { label: 'Review Recommended', color: 'text-rose-400', bg: 'bg-rose-950/70 border-rose-500/50' };
  };

  const tier = getMasteryTier(lastResult.scorePercent);

  const toggleExpand = (qId: string) => {
    setExpandedQuestionIds(prev => ({
      ...prev,
      [qId]: !prev[qId]
    }));
  };

  const filteredQuestions = questions.filter(q => {
    const ans = lastResult.answers[q.id];
    if (filterMode === 'missed') return ans && !ans.isCorrect;
    if (filterMode === 'correct') return ans && ans.isCorrect;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6 text-slate-100">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={exitToHub}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#111827] hover:bg-[#1E293B] text-slate-300 text-xs font-semibold border border-[#1F2937] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Assessment Hub</span>
        </button>

        <span className="text-xs font-mono text-slate-400">
          Completed {new Date(lastResult.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      {/* Main Score Hero Card */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left Column: Big Percentage & Tier */}
          <div className="md:col-span-5 text-center md:text-left border-b md:border-b-0 md:border-r border-[#1F2937] pb-6 md:pb-0 md:pr-6">
            <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border mb-3 ${tier.bg} ${tier.color}`}>
              {tier.label}
            </div>

            <div className="flex items-baseline justify-center md:justify-start gap-3">
              <span className="text-5xl sm:text-6xl font-black text-slate-100 font-mono tracking-tight">
                {lastResult.scorePercent}%
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-400">
              <strong className="text-emerald-400 font-mono">{lastResult.correctCount}</strong> correct out of <span className="font-mono">{lastResult.totalQuestions}</span> questions
            </p>

            <div className="mt-4 flex items-center justify-center md:justify-start gap-4 text-xs font-mono text-slate-400">
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{formatTime(lastResult.timeSpentSeconds)}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-400" />
                <span>{Math.round(lastResult.timeSpentSeconds / lastResult.totalQuestions)}s / question</span>
              </div>
            </div>
          </div>

          {/* Right Column: Topic Breakdown Bars */}
          <div className="md:col-span-7 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono mb-2">
              Topic Mastery Performance
            </h3>

            {(Object.keys(lastResult.topicBreakdown) as AssessmentTopic[]).map(tKey => {
              const data = lastResult.topicBreakdown[tKey];
              if (!data || data.total === 0) return null;
              const meta = TOPICS_METADATA[tKey];
              const pct = Math.round((data.correct / data.total) * 100);

              return (
                <div key={tKey} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium truncate max-w-[220px]">
                      {meta?.title || tKey}
                    </span>
                    <span className="font-mono text-slate-400">
                      {data.correct}/{data.total} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#1F2937] rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        pct >= 80 ? 'bg-emerald-400' : pct >= 50 ? 'bg-sky-400' : 'bg-amber-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="mt-8 pt-6 border-t border-[#1F2937] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex flex-col xs:flex-row items-stretch sm:items-center gap-2">
            <button
              onClick={retakeQuiz}
              className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-[#1E293B] hover:bg-[#334155] text-slate-200 border border-[#334155] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retake This Assessment</span>
            </button>

            {missedCount > 0 && (
              <button
                onClick={retakeMissedQuestions}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-amber-950/70 hover:bg-amber-900 text-amber-300 border border-amber-500/50 transition-colors cursor-pointer"
              >
                <span>Practice {missedCount} Missed Questions</span>
              </button>
            )}
          </div>

          <button
            onClick={exitToHub}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold bg-slate-100 hover:bg-white text-slate-950 transition-all shadow-sm cursor-pointer"
          >
            <span>Choose Another Assessment</span>
          </button>
        </div>
      </div>

      {/* Detailed Question Review Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Detailed Question Analysis & Explanations
            </h3>
            <p className="text-xs text-slate-400">
              Review every answer with textbook-rigorous explanations and academic references.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#111827] border border-[#1F2937] p-1 rounded-lg text-xs font-medium">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterMode === 'all' 
                  ? 'bg-[#1E293B] text-slate-100 font-bold' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({questions.length})
            </button>
            <button
              onClick={() => setFilterMode('missed')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterMode === 'missed' 
                  ? 'bg-rose-950/80 text-rose-300 font-bold border border-rose-500/40' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Missed ({missedCount})
            </button>
            <button
              onClick={() => setFilterMode('correct')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterMode === 'correct' 
                  ? 'bg-emerald-950/80 text-emerald-300 font-bold border border-emerald-500/40' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Correct ({lastResult.correctCount})
            </button>
          </div>
        </div>

        {/* Question Cards */}
        <div className="space-y-3">
          {filteredQuestions.map((q, idx) => {
            const ans = lastResult.answers[q.id];
            const isCorrect = ans?.isCorrect ?? false;
            const userChoice = ans?.selected ?? -1;
            const isExpanded = expandedQuestionIds[q.id] ?? true;

            return (
              <div 
                key={q.id}
                className={`bg-[#111827] border rounded-xl p-4 sm:p-5 shadow-sm transition-all ${
                  isCorrect 
                    ? 'border-[#1F2937] hover:border-emerald-500/40' 
                    : 'border-rose-900/60 hover:border-rose-500/60'
                }`}
              >
                {/* Question Header */}
                <div 
                  onClick={() => toggleExpand(q.id)}
                  className="flex items-start justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isCorrect ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' : 'bg-rose-950 text-rose-400 border border-rose-500/40'
                      }`}>
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <span className="text-xs font-mono text-slate-400">Q{idx + 1}</span>
                      <span className="text-[10px] font-semibold text-slate-300 bg-[#1E293B] px-2 py-0.5 rounded border border-[#334155]">
                        {q.topicLabel}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 bg-[#18202F] px-1.5 py-0.5 rounded border border-[#334155]">
                        {q.difficulty}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-semibold text-slate-100 pt-1">
                      {q.question}
                    </h4>
                  </div>

                  <button className="text-slate-500 hover:text-slate-300 mt-1">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mt-4 pt-3 border-t border-[#1F2937] space-y-3">
                    {q.codeSnippet && (
                      <div className="bg-[#090D16] border border-[#1F2937] rounded p-3 font-mono text-xs text-sky-300">
                        <pre>{q.codeSnippet}</pre>
                      </div>
                    )}

                    {/* Options list */}
                    <div className="space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isUserChoice = userChoice === oIdx;
                        const isCorrectAnswer = oIdx === q.correctAnswerIndex;

                        let rowStyle = 'bg-[#18202F]/60 border-[#1F2937] text-slate-400';
                        if (isCorrectAnswer) {
                          rowStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold';
                        } else if (isUserChoice && !isCorrectAnswer) {
                          rowStyle = 'bg-rose-950/60 border-rose-500 text-rose-200 line-through';
                        }

                        return (
                          <div 
                            key={oIdx}
                            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 ${rowStyle}`}
                          >
                            <span className="font-mono text-[10px] font-bold w-4 shrink-0 mt-0.5">
                              {String.fromCharCode(65 + oIdx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                            {isCorrectAnswer && (
                              <span className="text-[10px] uppercase font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-500/40 shrink-0">
                                Correct Answer
                              </span>
                            )}
                            {isUserChoice && !isCorrectAnswer && (
                              <span className="text-[10px] uppercase font-bold text-rose-400 px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/40 shrink-0">
                                Your Selection
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Full Academic Explanation */}
                    <div className="bg-[#18202F] border border-[#334155] rounded-lg p-3 text-xs leading-relaxed text-slate-200">
                      <strong className="block text-slate-100 font-semibold mb-1">
                        Explanation:
                      </strong>
                      <p>{q.explanation}</p>
                      {q.pedagogicalNote && (
                        <div className="mt-2 text-[11px] text-slate-400 font-mono border-t border-slate-700/50 pt-1.5">
                          Academic Source: {q.pedagogicalNote}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
