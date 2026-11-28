import { describe, it, expect, beforeEach } from 'vitest';
import { 
  ASSESSMENT_QUESTIONS, 
  getQuestionsByTopic, 
  getQuestionsByDifficulty, 
  getComprehensiveExamQuestions,
  TOPICS_METADATA 
} from '../data/assessmentQuestions';
import { useAssessmentStore } from '../../../store/assessmentStore';
import type { AssessmentTopic } from '../types/assessment.types';

describe('Knowledge Check Assessment Questions Database', () => {
  it('contains at least 36 high-quality technical questions', () => {
    expect(ASSESSMENT_QUESTIONS.length).toBeGreaterThanOrEqual(36);
  });

  it('covers all 6 computer organisation modules', () => {
    const topics: AssessmentTopic[] = ['fundamentals', 'arithmetic', 'datapath', 'assembly', 'memory', 'pipelining'];
    topics.forEach(t => {
      const qList = getQuestionsByTopic(t);
      expect(qList.length).toBeGreaterThanOrEqual(6);
      expect(TOPICS_METADATA[t]).toBeDefined();
    });
  });

  it('has balanced difficulty tiers for every topic', () => {
    const topics: AssessmentTopic[] = ['fundamentals', 'arithmetic', 'datapath', 'assembly', 'memory', 'pipelining'];
    topics.forEach(t => {
      const qList = getQuestionsByTopic(t);
      const hasBeginner = qList.some(q => q.difficulty === 'Beginner');
      const hasIntermediate = qList.some(q => q.difficulty === 'Intermediate');
      const hasAdvanced = qList.some(q => q.difficulty === 'Advanced');

      expect(hasBeginner).toBe(true);
      expect(hasIntermediate).toBe(true);
      expect(hasAdvanced).toBe(true);
    });
  });

  it('validates integrity of all questions (options length, correct index, explanation)', () => {
    ASSESSMENT_QUESTIONS.forEach(q => {
      expect(q.options.length).toBe(4);
      expect(q.correctAnswerIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctAnswerIndex).toBeLessThanOrEqual(3);
      expect(q.explanation.trim().length).toBeGreaterThan(15);
      expect(q.question.trim().length).toBeGreaterThan(10);
      expect(['mcq', 'output_prediction', 'instruction_tracing', 'scenario']).toContain(q.type);
    });
  });

  it('filters questions by difficulty accurately', () => {
    const beginners = getQuestionsByDifficulty('Beginner');
    const intermediates = getQuestionsByDifficulty('Intermediate');
    const advanceds = getQuestionsByDifficulty('Advanced');

    expect(beginners.length).toBeGreaterThan(0);
    expect(intermediates.length).toBeGreaterThan(0);
    expect(advanceds.length).toBeGreaterThan(0);
    expect(beginners.every(q => q.difficulty === 'Beginner')).toBe(true);
  });

  it('generates a balanced comprehensive exam', () => {
    const exam = getComprehensiveExamQuestions(18);
    expect(exam.length).toBe(18);

    // Verify all 6 topics represented
    const topicsRepresented = new Set(exam.map(q => q.topic));
    expect(topicsRepresented.size).toBe(6);
  });
});

describe('useAssessmentStore', () => {
  beforeEach(() => {
    useAssessmentStore.getState().exitToHub();
  });

  it('starts a comprehensive assessment session', () => {
    const store = useAssessmentStore.getState();
    store.startQuiz({ mode: 'comprehensive', questionCount: 18 });

    const state = useAssessmentStore.getState();
    expect(state.activeView).toBe('quiz');
    expect(state.questions.length).toBe(18);
    expect(state.currentIndex).toBe(0);
    expect(Object.keys(state.userAnswers).length).toBe(0);
  });

  it('records answers and flags correctly', () => {
    const store = useAssessmentStore.getState();
    store.startQuiz({ mode: 'topic', topic: 'arithmetic' });

    const state = useAssessmentStore.getState();
    const firstQ = state.questions[0];

    store.answerQuestion(firstQ.id, 0);
    store.toggleFlagQuestion(firstQ.id);

    const updated = useAssessmentStore.getState();
    expect(updated.userAnswers[firstQ.id]).toBe(0);
    expect(updated.flaggedQuestionIds[firstQ.id]).toBe(true);

    // Toggle flag off
    store.toggleFlagQuestion(firstQ.id);
    expect(useAssessmentStore.getState().flaggedQuestionIds[firstQ.id]).toBe(false);
  });

  it('calculates accurate scores and breakdowns upon submission', () => {
    const store = useAssessmentStore.getState();
    store.startQuiz({ mode: 'topic', topic: 'fundamentals' });

    const state = useAssessmentStore.getState();
    // Answer first 3 correctly, rest wrong or unanswered
    state.questions.slice(0, 3).forEach(q => {
      store.answerQuestion(q.id, q.correctAnswerIndex);
    });

    store.submitQuiz();

    const submittedState = useAssessmentStore.getState();
    expect(submittedState.activeView).toBe('result');
    expect(submittedState.lastResult).toBeDefined();
    expect(submittedState.lastResult?.correctCount).toBe(3);
    expect(submittedState.lastResult?.topicBreakdown.fundamentals.correct).toBe(3);
    expect(submittedState.history.length).toBeGreaterThan(0);
  });

  it('allows retaking missed questions only', () => {
    const store = useAssessmentStore.getState();
    store.startQuiz({ mode: 'topic', topic: 'memory' });

    const state = useAssessmentStore.getState();
    // Answer only question 0 correctly, answer question 1 incorrectly
    store.answerQuestion(state.questions[0].id, state.questions[0].correctAnswerIndex);
    const wrongAnswer = (state.questions[1].correctAnswerIndex + 1) % 4;
    store.answerQuestion(state.questions[1].id, wrongAnswer);

    store.submitQuiz();

    // Now retake missed questions
    useAssessmentStore.getState().retakeMissedQuestions();

    const retakeState = useAssessmentStore.getState();
    expect(retakeState.activeView).toBe('quiz');
    // All retake questions were previously incorrect
    expect(retakeState.questions.length).toBeGreaterThan(0);
    expect(retakeState.questions.some(q => q.id === state.questions[0].id)).toBe(false);
  });
});
