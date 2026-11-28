import type { ActiveBus, ComponentId, CPUFlags, CPUStateSnapshot, ExecutionStage, TState } from './cpu.types';
import type { Instruction } from './instruction.types';

export interface EducationalExplanation {
  before: string;
  during: string;
  after: string;
  rtlOperations?: string[];
  controlSignals?: string[];
}

export interface MicroStepEvent {
  stage: ExecutionStage;
  tState: TState;
  subStageName?: string;
  description: string;
  rtlOperations?: string[];
  controlSignals?: string[];
  activeComponents: ComponentId[];
  activeBuses: ActiveBus[];
  flags?: Partial<CPUFlags>;
  stateSnapshot?: CPUStateSnapshot;
}

export interface InstructionExecutionResult {
  instruction: Instruction;
  microSteps: MicroStepEvent[];
  explanation: EducationalExplanation;
  previousState: CPUStateSnapshot;
  newState: CPUStateSnapshot;
  isHalted: boolean;
  cycleDuration: number;
}
