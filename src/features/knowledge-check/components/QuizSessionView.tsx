import React, { useEffect } from 'react';
import { 
  Clock, 
  Flag, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  Check, 
  Sparkles
} from 'lucide-react';
import { useAssessmentStore } from '../../../store/assessmentStore';

export const QuizSessionView: React.FC = () => {
  const { 
    questions, 
    currentIndex, 
    userAnswers, 
    flaggedQuestionIds, 
    elapsedSeconds, 
    instantFeedback,
    quizConfig,
    answerQuestion, 
    toggleFlagQuestion, 
    goToQuestion, 
    nextQuestion, 
    previousQuestion, 
    submitQuiz, 
    setInstantFeedback,
    updateTimer, 
    exitToHub 
  } = useAssessmentStore();

  useEffect(() => {
    const timer = setInterval(() => {
      updateTimer();
    }, 1000);
    return () => clearInterval(timer);
  }, [updateTimer]);

  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-12 text-slate-300">
        <p>No questions selected for this session.</p>
        <button
          onClick={exitToHub}
          className="mt-4 px-4 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-xs font-semibold text-slate-200"
        >
          Return to Assessment Hub
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const userChoice = userAnswers[currentQ.id];
  const isAnswered = userChoice !== undefined;
  const isFlagged = !!flaggedQuestionIds[currentQ.id];
  const totalCount = questions.length;
  const answeredCount = Object.keys(userAnswers).length;
  const progressPercent = Math.round(((currentIndex + 1) / totalCount) * 100);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'Beginner':
        return 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40';
      case 'Intermediate':
        return 'bg-sky-950/70 text-sky-400 border-sky-500/40';
      case 'Advanced':
        return 'bg-purple-950/70 text-purple-400 border-purple-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 sm:py-6 space-y-4 text-slate-100">
      {/* Session Top Bar */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={exitToHub}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E293B] hover:bg-[#334155] text-slate-300 text-xs font-semibold border border-[#334155] transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Exit Assessment</span>
          </button>
          
          <div className="hidden sm:block text-xs font-mono text-slate-400">
            Mode: <span className="text-slate-200 capitalize font-bold">{quizConfig?.mode}</span>
          </div>
        </div>

        {/* Status / Timer / Toggle */}
        <div className="flex items-center gap-3">
          {/* Instant feedback toggle */}
          <button
            onClick={() => setInstantFeedback(!instantFeedback)}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium border transition-colors ${
              instantFeedback
                ? 'bg-sky-950/60 text-sky-300 border-sky-500/40'
                : 'bg-[#18202F] text-slate-400 border-[#334155] hover:text-slate-200'
            }`}
            title="Show explanation immediately after answering"
          >
            <Sparkles className="w-3 h-3 text-sky-400" />
            <span>Practice Mode: {instantFeedback ? 'ON' : 'OFF'}</span>
          </button>

          {/* Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#18202F] border border-[#334155] text-xs font-mono text-emerald-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>

          {/* Flag Question */}
          <button
            onClick={() => toggleFlagQuestion(currentQ.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              isFlagged 
                ? 'bg-amber-950/70 text-amber-300 border-amber-500/50' 
                : 'bg-[#18202F] text-slate-400 border-[#334155] hover:text-slate-200'
            }`}
          >
            <Flag className={`w-3.5 h-3.5 ${isFlagged ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span className="hidden sm:inline">{isFlagged ? 'Flagged' : 'Flag'}</span>
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Question <strong className="text-slate-200 font-mono">{currentIndex + 1}</strong> of <span className="font-mono">{totalCount}</span></span>
          <span><strong className="text-emerald-400 font-mono">{answeredCount}</strong> answered</span>
        </div>
        <div className="w-full h-1.5 bg-[#1F2937] rounded-full overflow-hidden">
          <div 
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 sm:p-7 shadow-md space-y-5">
        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getDifficultyBadge(currentQ.difficulty)}`}>
            {currentQ.difficulty}
          </span>
          <span className="text-[10px] font-semibold text-slate-300 bg-[#1E293B] border border-[#334155] px-2 py-0.5 rounded">
            {currentQ.topicLabel}
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase bg-[#18202F] px-2 py-0.5 rounded border border-[#334155]">
            {currentQ.type.replace('_', ' ')}
          </span>
        </div>

        {/* Question Text */}
        <h2 className="text-base sm:text-lg font-semibold text-slate-100 leading-snug">
          {currentQ.question}
        </h2>

        {/* Optional Code Snippet */}
        {currentQ.codeSnippet && (
          <div className="bg-[#090D16] border border-[#1F2937] rounded-lg p-3.5 font-mono text-xs sm:text-sm text-sky-300 leading-relaxed overflow-x-auto shadow-inner">
            <pre>{currentQ.codeSnippet}</pre>
          </div>
        )}

        {/* 4 Choices */}
        <div className="space-y-2.5 pt-2">
          {currentQ.options.map((option, optIdx) => {
            const isSelected = userChoice === optIdx;
            const isCorrectAnswer = optIdx === currentQ.correctAnswerIndex;
            
            let btnStyle = 'bg-[#18202F] border-[#334155] text-slate-200 hover:border-slate-500 hover:bg-[#1E293B]';

            if (instantFeedback && isAnswered) {
              if (isCorrectAnswer) {
                btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold';
              } else if (isSelected && !isCorrectAnswer) {
                btnStyle = 'bg-rose-950/60 border-rose-500 text-rose-200';
              } else {
                btnStyle = 'bg-[#18202F]/50 border-[#1F2937] text-slate-400 opacity-60';
              }
            } else if (isSelected) {
              btnStyle = 'bg-slate-800 border-slate-300 text-white font-semibold shadow-sm ring-1 ring-slate-400';
            }

            return (
              <button
                key={optIdx}
                onClick={() => answerQuestion(currentQ.id, optIdx)}
                className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-3 cursor-pointer ${btnStyle}`}
              >
                <span className={`w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-mono shrink-0 mt-0.5 ${
                  isSelected ? 'bg-current text-slate-950 font-bold' : ''
                }`}>
                  {instantFeedback && isAnswered && isCorrectAnswer ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : instantFeedback && isAnswered && isSelected && !isCorrectAnswer ? (
                    <XCircle className="w-3 h-3" />
                  ) : (
                    String.fromCharCode(65 + optIdx)
                  )}
                </span>
                <span className="leading-relaxed flex-1">{option}</span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback Explanation (in practice mode) */}
        {instantFeedback && isAnswered && (
          <div className={`mt-4 p-4 rounded-xl border text-xs sm:text-sm leading-relaxed ${
            userChoice === currentQ.correctAnswerIndex
              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/40 border-rose-500/40 text-rose-200'
          }`}>
            <div className="flex items-center gap-2 font-bold mb-1.5">
              {userChoice === currentQ.correctAnswerIndex ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Correct Answer</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-rose-400" />
                  <span className="text-rose-300">Incorrect</span>
                </>
              )}
            </div>
            <p className="text-slate-300 leading-relaxed">{currentQ.explanation}</p>
            {currentQ.pedagogicalNote && (
              <div className="mt-2 text-xs text-slate-400 font-mono border-t border-slate-700/50 pt-2">
                Reference: {currentQ.pedagogicalNote}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Matrix & Action Controls */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
        {/* Mobile: Row 1 has Prev and Next/Submit */}
        <div className="flex items-center justify-between w-full sm:w-auto order-1">
          {/* Previous Button */}
          <button
            onClick={previousQuestion}
            disabled={currentIndex === 0}
            className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${
              currentIndex === 0
                ? 'opacity-40 cursor-not-allowed bg-[#18202F] text-slate-500 border-transparent'
                : 'bg-[#1E293B] hover:bg-[#334155] text-slate-200 border-[#334155] cursor-pointer'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          {/* Next / Submit on mobile */}
          <div className="sm:hidden">
            {currentIndex < totalCount - 1 ? (
              <button
                onClick={nextQuestion}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-[#334155] text-slate-200 border border-[#334155] transition-all cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-950/50 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Matrix Jump Grid */}
        <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-md order-2">
          {questions.map((q, idx) => {
            const answered = userAnswers[q.id] !== undefined;
            const flagged = !!flaggedQuestionIds[q.id];
            const isCurrent = idx === currentIndex;

            let pillStyle = 'bg-[#18202F] text-slate-400 border-[#334155]';
            if (isCurrent) {
              pillStyle = 'ring-2 ring-sky-400 text-sky-200 bg-sky-950/80 border-sky-400 font-bold';
            } else if (flagged) {
              pillStyle = 'bg-amber-950/60 text-amber-300 border-amber-500/50';
            } else if (answered) {
              pillStyle = 'bg-[#064E3B] text-emerald-300 border-emerald-500/40';
            }

            return (
              <button
                key={q.id}
                onClick={() => goToQuestion(idx)}
                className={`w-7 h-7 rounded-md text-[11px] font-mono border transition-all flex items-center justify-center relative cursor-pointer ${pillStyle}`}
              >
                <span>{idx + 1}</span>
                {flagged && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-0.5 right-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop Next / Submit Button */}
        <div className="hidden sm:block order-3">
          {currentIndex < totalCount - 1 ? (
            <button
              onClick={nextQuestion}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#1E293B] hover:bg-[#334155] text-slate-200 border border-[#334155] transition-all cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={submitQuiz}
              className="flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-950/50 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Assessment</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
