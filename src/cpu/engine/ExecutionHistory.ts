import type { CPUStateSnapshot } from '../types/cpu.types';
import type { InstructionExecutionResult } from '../types/event.types';

export interface HistoryEntry {
  state: CPUStateSnapshot;
  result?: InstructionExecutionResult;
}

export class ExecutionHistory {
  private history: HistoryEntry[] = [];
  private maxDepth: number;

  constructor(maxDepth: number = 200) {
    this.maxDepth = maxDepth;
  }

  public push(state: CPUStateSnapshot, result?: InstructionExecutionResult): void {
    const clonedState: CPUStateSnapshot = {
      registers: { ...state.registers },
      irString: state.irString,
      flags: { ...state.flags },
      stage: state.stage,
      memory: [...state.memory],
      isHalted: state.isHalted,
      cycleCount: state.cycleCount,
      instructionCount: state.instructionCount,
      activeComponents: [...state.activeComponents],
      activeBuses: state.activeBuses.map(b => ({ ...b })),
      lastError: state.lastError,
    };

    this.history.push({
      state: clonedState,
      result,
    });

    if (this.history.length > this.maxDepth) {
      this.history.shift();
    }
  }

  public pop(): HistoryEntry | null {
    if (this.history.length === 0) {
      return null;
    }
    return this.history.pop() || null;
  }

  public peek(): HistoryEntry | null {
    if (this.history.length === 0) {
      return null;
    }
    return this.history[this.history.length - 1];
  }

  public clear(): void {
    this.history = [];
  }

  public getLength(): number {
    return this.history.length;
  }

  public getAll(): HistoryEntry[] {
    return [...this.history];
  }
}
