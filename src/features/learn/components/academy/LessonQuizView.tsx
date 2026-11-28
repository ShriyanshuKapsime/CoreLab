import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import type { QuizQuestion } from '../../types/curriculum.types';

interface LessonQuizViewProps {
  questions: QuizQuestion[];
}

export const LessonQuizView: React.FC<LessonQuizViewProps> = ({ questions }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const handleSelect = (questionId: string, optionIdx: number) => {
    // Prevent changing answer once selected
    if (revealed[questionId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setRevealed((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setRevealed({});
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = questions.filter((q, idx) => {
    const qKey = q.id || `q-${idx}`;
    const targetIdx = q.correctAnswerIndex ?? q.correctIndex ?? 0;
    return selectedAnswers[qKey] === targetIdx;
  }).length;

  return (
    <div className="border border-[#1F2937] rounded-xl overflow-hidden bg-[#111827] mb-8 shadow-sm">
      {/* Quiz Header Banner */}
      <div className="px-5 py-4 bg-[#0B0F19] border-b border-[#1F2937] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded bg-sky-950 border border-sky-500/40 text-sky-400 font-mono text-[10px] font-bold flex items-center justify-center">
            MCQ
          </span>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">
              Concept Mastery Check
            </h3>
            <p className="text-xs text-slate-400">
              Select an option to lock in your answer and view detailed feedback.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {answeredCount > 0 && (
            <>
              <div className="px-3 py-1 text-xs font-mono font-bold rounded-lg bg-[#1E293B] border border-[#334155] text-slate-200">
                Score: <span className="text-emerald-400">{correctCount}</span> / {questions.length}
              </div>
              <button
                onClick={handleResetQuiz}
                className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#1E293B] hover:bg-[#334155] text-slate-300 border border-[#334155] transition-colors"
                title="Reset this quiz to try again"
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="p-5 space-y-6">
        {questions.map((q, qIdx) => {
          const qKey = q.id || `q-${qIdx}`;
          const targetAnswer = q.correctAnswerIndex ?? q.correctIndex ?? 0;
          const userChoice = selectedAnswers[qKey];
          const isAnswered = revealed[qKey];
          const isCorrect = userChoice === targetAnswer;

          return (
            <div key={qKey} className="bg-[#0B0F19] border border-[#1E293B] rounded-xl p-4 sm:p-5">
              <div className="flex items-start gap-2.5 mb-3">
                <span className="px-2 py-0.5 text-xs font-mono font-bold rounded bg-[#1E293B] text-slate-400">
                  Q{qIdx + 1}
                </span>
                <p className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                  {q.question}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-2 mb-3">
                {q.options.map((opt, optIdx) => {
                  let optStyle =
                    'bg-[#161F2E]/80 border-[#334155] text-slate-300 hover:border-slate-500 hover:bg-[#1E293B]';

                  if (isAnswered) {
                    if (optIdx === targetAnswer) {
                      optStyle =
                        'bg-emerald-950/80 border-emerald-500 text-emerald-300 font-semibold shadow-sm shadow-emerald-950';
                    } else if (userChoice === optIdx) {
                      optStyle = 'bg-rose-950/80 border-rose-500 text-rose-300 font-semibold';
                    } else {
                      optStyle = 'bg-[#111827] border-[#1F2937] text-slate-500 opacity-60';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      disabled={isAnswered}
                      onClick={() => handleSelect(qKey, optIdx)}
                      className={`w-full text-left p-3 rounded-lg border text-xs sm:text-sm transition-all flex items-start gap-3 ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${optStyle}`}
                    >
                      <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5">
                        {isAnswered && optIdx === targetAnswer ? (
                          <Check className="w-3 h-3 stroke-[3]" />
                        ) : isAnswered && userChoice === optIdx ? (
                          <X className="w-3 h-3 stroke-[3]" />
                        ) : (
                          String.fromCharCode(65 + optIdx)
                        )}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback and Explanation */}
              {isAnswered && (
                <div
                  className={`p-3 rounded-lg border text-xs leading-relaxed ${
                    isCorrect
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                      : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
                  }`}
                >
                  <strong className="flex items-center gap-1.5 font-bold mb-1">
                    {isCorrect ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3] text-emerald-400" />
                        <span>Correct!</span>
                      </>
                    ) : (
                      <>
                        <X className="w-3.5 h-3.5 stroke-[3] text-rose-400" />
                        <span>Not quite.</span>
                      </>
                    )}
                  </strong>
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
