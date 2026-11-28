import { create } from 'zustand';
import type { 
  AssessmentQuestion, 
  AssessmentResult, 
  AssessmentTopic, 
  DifficultyLevel, 
  QuizConfig 
} from '../features/knowledge-check/types/assessment.types';
import { 
  ASSESSMENT_QUESTIONS, 
  getComprehensiveExamQuestions, 
  getQuestionsByDifficulty, 
  getQuestionsByTopic 
} from '../features/knowledge-check/data/assessmentQuestions';

export type AssessmentView = 'hub' | 'quiz' | 'result';

interface AssessmentStoreState {
  activeView: AssessmentView;
  quizConfig: QuizConfig | null;
  questions: AssessmentQuestion[];
  currentIndex: number;
  userAnswers: Record<string, number>;
  flaggedQuestionIds: Record<string, boolean>;
  startTime: number;
  elapsedSeconds: number;
  instantFeedback: boolean;
  lastResult: AssessmentResult | null;
  history: AssessmentResult[];

  // Actions
  startQuiz: (config: QuizConfig) => void;
  answerQuestion: (questionId: string, optionIndex: number) => void;
  toggleFlagQuestion: (questionId: string) => void;
  goToQuestion: (index: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  submitQuiz: () => void;
  retakeQuiz: () => void;
  retakeMissedQuestions: () => void;
  exitToHub: () => void;
  setInstantFeedback: (enabled: boolean) => void;
  updateTimer: () => void;
  resetAssessmentHistory: () => void;
}

const STORAGE_KEY = 'corelab_assessment_history_v1';

function loadPersistedHistory(): AssessmentResult[] {
  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    }
  } catch (err) {
    console.warn('Failed to load assessment history:', err);
  }
  return [];
}

function persistHistory(history: AssessmentResult[]) {
  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    }
  } catch (err) {
    console.warn('Failed to save assessment history:', err);
  }
}

export const useAssessmentStore = create<AssessmentStoreState>((set, get) => ({
  activeView: 'hub',
  quizConfig: null,
  questions: [],
  currentIndex: 0,
  userAnswers: {},
  flaggedQuestionIds: {},
  startTime: 0,
  elapsedSeconds: 0,
  instantFeedback: false,
  lastResult: null,
  history: loadPersistedHistory(),

  startQuiz: (config: QuizConfig) => {
    let selectedQuestions: AssessmentQuestion[] = [];

    if (config.mode === 'comprehensive') {
      selectedQuestions = getComprehensiveExamQuestions(config.questionCount || 18);
    } else if (config.mode === 'topic' && config.topic) {
      selectedQuestions = getQuestionsByTopic(config.topic);
    } else if (config.mode === 'difficulty' && config.difficulty) {
      selectedQuestions = getQuestionsByDifficulty(config.difficulty);
    } else {
      selectedQuestions = ASSESSMENT_QUESTIONS.slice(0, config.questionCount || 12);
    }

    set({
      activeView: 'quiz',
      quizConfig: config,
      questions: selectedQuestions,
      currentIndex: 0,
      userAnswers: {},
      flaggedQuestionIds: {},
      startTime: Date.now(),
      elapsedSeconds: 0,
      instantFeedback: config.instantFeedback ?? false
    });
  },

  answerQuestion: (questionId: string, optionIndex: number) => {
    set(state => ({
      userAnswers: {
        ...state.userAnswers,
        [questionId]: optionIndex
      }
    }));
  },

  toggleFlagQuestion: (questionId: string) => {
    set(state => ({
      flaggedQuestionIds: {
        ...state.flaggedQuestionIds,
        [questionId]: !state.flaggedQuestionIds[questionId]
      }
    }));
  },

  goToQuestion: (index: number) => {
    const { questions } = get();
    if (index >= 0 && index < questions.length) {
      set({ currentIndex: index });
    }
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex < questions.length - 1) {
      set({ currentIndex: currentIndex + 1 });
    }
  },

  previousQuestion: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1 });
    }
  },

  updateTimer: () => {
    const { startTime } = get();
    if (startTime > 0) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      set({ elapsedSeconds: elapsed });
    }
  },

  setInstantFeedback: (enabled: boolean) => {
    set({ instantFeedback: enabled });
  },

  submitQuiz: () => {
    const { questions, userAnswers, quizConfig, startTime, history } = get();
    const timeSpent = Math.max(1, Math.floor((Date.now() - startTime) / 1000));

    const topicBreakdown: Record<AssessmentTopic, { correct: number; total: number }> = {
      fundamentals: { correct: 0, total: 0 },
      arithmetic: { correct: 0, total: 0 },
      datapath: { correct: 0, total: 0 },
      assembly: { correct: 0, total: 0 },
      memory: { correct: 0, total: 0 },
      pipelining: { correct: 0, total: 0 }
    };

    const difficultyBreakdown: Record<DifficultyLevel, { correct: number; total: number }> = {
      Beginner: { correct: 0, total: 0 },
      Intermediate: { correct: 0, total: 0 },
      Advanced: { correct: 0, total: 0 }
    };

    const answersDetail: Record<string, { selected: number; correct: number; isCorrect: boolean }> = {};
    let correctCount = 0;

    questions.forEach(q => {
      const userChoice = userAnswers[q.id];
      const isCorrect = userChoice === q.correctAnswerIndex;

      if (isCorrect) correctCount++;

      // Tally topics
      topicBreakdown[q.topic].total += 1;
      if (isCorrect) topicBreakdown[q.topic].correct += 1;

      // Tally difficulty
      difficultyBreakdown[q.difficulty].total += 1;
      if (isCorrect) difficultyBreakdown[q.difficulty].correct += 1;

      answersDetail[q.id] = {
        selected: userChoice !== undefined ? userChoice : -1,
        correct: q.correctAnswerIndex,
        isCorrect
      };
    });

    const scorePercent = questions.length > 0 
      ? Math.round((correctCount / questions.length) * 100) 
      : 0;

    const result: AssessmentResult = {
      id: 'res-' + Date.now(),
      timestamp: Date.now(),
      mode: quizConfig?.mode || 'comprehensive',
      topic: quizConfig?.topic,
      difficulty: quizConfig?.difficulty,
      totalQuestions: questions.length,
      correctCount,
      scorePercent,
      timeSpentSeconds: timeSpent,
      topicBreakdown,
      difficultyBreakdown,
      answers: answersDetail
    };

    const newHistory = [result, ...history].slice(0, 50);
    persistHistory(newHistory);

    set({
      activeView: 'result',
      lastResult: result,
      history: newHistory
    });
  },

  retakeQuiz: () => {
    const { quizConfig, startQuiz } = get();
    if (quizConfig) {
      startQuiz(quizConfig);
    }
  },

  retakeMissedQuestions: () => {
    const { lastResult, questions } = get();
    if (!lastResult) return;

    const missedQuestions = questions.filter(q => {
      const ans = lastResult.answers[q.id];
      return ans && !ans.isCorrect;
    });

    if (missedQuestions.length === 0) return;

    set({
      activeView: 'quiz',
      quizConfig: { mode: 'comprehensive', questionCount: missedQuestions.length },
      questions: missedQuestions,
      currentIndex: 0,
      userAnswers: {},
      flaggedQuestionIds: {},
      startTime: Date.now(),
      elapsedSeconds: 0
    });
  },

  exitToHub: () => {
    set({
      activeView: 'hub',
      quizConfig: null,
      questions: [],
      currentIndex: 0,
      userAnswers: {},
      flaggedQuestionIds: {}
    });
  },

  resetAssessmentHistory: () => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
    set({ history: [], lastResult: null });
  }
}));
