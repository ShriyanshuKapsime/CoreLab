export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type QuestionType = 
  | 'mcq'
  | 'output_prediction'
  | 'instruction_tracing'
  | 'scenario';

export type AssessmentTopic = 
  | 'fundamentals'
  | 'arithmetic'
  | 'datapath'
  | 'assembly'
  | 'memory'
  | 'pipelining';

export interface AssessmentQuestion {
  id: string;
  topic: AssessmentTopic;
  topicLabel: string;
  difficulty: DifficultyLevel;
  type: QuestionType;
  question: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctAnswerIndex: number;
  explanation: string;
  pedagogicalNote?: string;
}

export type QuizMode = 'comprehensive' | 'topic' | 'difficulty';

export interface QuizConfig {
  mode: QuizMode;
  topic?: AssessmentTopic;
  difficulty?: DifficultyLevel;
  questionCount?: number;
  instantFeedback?: boolean;
}

export interface AssessmentResult {
  id: string;
  timestamp: number;
  mode: QuizMode;
  topic?: AssessmentTopic;
  difficulty?: DifficultyLevel;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  timeSpentSeconds: number;
  topicBreakdown: Record<AssessmentTopic, { correct: number; total: number }>;
  difficultyBreakdown: Record<DifficultyLevel, { correct: number; total: number }>;
  answers: Record<string, { selected: number; correct: number; isCorrect: boolean }>;
}

export interface TopicMetadata {
  id: AssessmentTopic;
  title: string;
  subtitle: string;
  description: string;
  relatedModuleNumber: number;
}
