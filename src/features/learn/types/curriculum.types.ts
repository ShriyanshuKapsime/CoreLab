export type LessonDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type DiagramType = 
  | 'functional_units'
  | 'harvard_vs_von_neumann'
  | 'cpu_architecture'
  | 'cpu_internal_architecture'
  | 'single_bus_datapath'
  | 'register_file'
  | 'number_systems'
  | 'logic_gates'
  | 'full_adder'
  | 'instruction_format'
  | 'memory_hierarchy'
  | 'cache_organisation'
  | 'fetch_decode_execute'
  | 'pipeline_stages'
  | 'pipeline_timing'
  | 'pipeline_hazards';

export type InteractiveDemoType =
  | 'binary_converter'
  | 'alu_arithmetic'
  | 'datapath_transfer'
  | 'pipeline_stepper'
  | 'pipeline_visualizer'
  | 'cache_calc'
  | 'instruction_format'
  | 'isa_builder'
  | 'clock_performance'
  | 'logic_masking'
  | 'stack_operations'
  | 'cache_replacement'
  | 'branch_predictor';

export interface TheorySection {
  title: string;
  content: string;
  keyPoints?: string[];
  equation?: string;
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  callout?: {
    type: 'note' | 'tip' | 'warning' | 'corelab';
    title?: string;
    text: string;
  };
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  solution: string;
}

export interface QuizQuestion {
  id?: string;
  question: string;
  options: string[];
  correctIndex?: number;
  correctAnswerIndex?: number;
  explanation: string;
}

export interface TerminologyItem {
  term: string;
  definition: string;
}

export interface LessonSummary {
  keyTakeaways: string[];
  terminology: TerminologyItem[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  lessonNumber: number;
  title: string;
  estimatedTime: string;
  difficulty: LessonDifficulty;
  objectives: string[];
  theory: {
    introduction: string;
    sections: TheorySection[];
  };
  diagramType?: DiagramType;
  interactiveDemoType?: InteractiveDemoType;
  workedExamples: WorkedExample[];
  summary: LessonSummary;
  quiz: QuizQuestion[];
}

export interface CurriculumModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  description: string;
  difficulty: LessonDifficulty;
  estimatedHours: string;
  lessons: Lesson[];
}

export interface ModuleProgressStats {
  moduleId: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
  completionPercentage: number;
  isCompleted: boolean;
  isFullyCompleted: boolean;
}

export interface OverallProgressStats {
  totalModules: number;
  totalModulesCount: number;
  totalLessons: number;
  completedLessons: number;
  remainingLessons: number;
  percentage: number;
  overallPercentage: number;
  completedModulesCount: number;
  lastStudiedLesson?: Lesson | null;
  lastStudiedLessonId: string | null;
  moduleStats: ModuleProgressStats[];
  nextLessonToStudy: { moduleId: string; lessonId: string; title: string } | null;
}
