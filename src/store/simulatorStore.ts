import { create } from 'zustand';
import { CPUEngine } from '../cpu/engine/CPUEngine';
import type { ComponentId, CPUStateSnapshot } from '../cpu/types/cpu.types';
import type { EducationalExplanation, InstructionExecutionResult } from '../cpu/types/event.types';
import type { Instruction } from '../cpu/types/instruction.types';
import { EXPERIMENTS } from '../data/experiments';
import type { Experiment } from '../data/experiments';

export type NavigationPage = 
  | 'dashboard'
  | 'learn'
  | 'basic-simulator'
  | 'advanced-simulator'
  | 'knowledge-check';

export type ExecutionSpeed = 0.5 | 1 | 1.5 | 2;

export type SupportingTab = 'inspector' | 'registers' | 'memory' | 'code' | 'history' | 'explainer';

export type ExecutionMode = 'instruction' | 'micro';

export interface MemoryAccessEvent {
  type: 'READ' | 'WRITE';
  address: number;
  value: number;
}

const SPEED_DELAYS: Record<ExecutionSpeed, number> = {
  0.5: 1800,
  1: 1000,
  1.5: 600,
  2: 350,
};

interface SimulatorState {
  currentPage: NavigationPage;
  selectedExperiment: Experiment | null;
  cpuEngine: CPUEngine;
  snapshot: CPUStateSnapshot;
  instructions: Instruction[];
  currentInstruction: Instruction | null;
  lastResult: InstructionExecutionResult | null;
  explanation: EducationalExplanation | null;
  isPlaying: boolean;
  speed: ExecutionSpeed;
  executionMode: ExecutionMode;
  clockPulse: boolean;
  autoplayTimerId: number | null;
  selectedComponent: ComponentId | null;
  highlightedMemoryAddr: number | null;
  activeTab: SupportingTab;
  inspectedSnapshot: CPUStateSnapshot | null;
  lastMemoryAccess: MemoryAccessEvent | null;

  // Actions
  navigateTo: (page: NavigationPage) => void;
  selectExperiment: (experiment: Experiment) => void;
  stepForward: () => boolean;
  stepInstruction: () => boolean;
  stepMicro: () => boolean;
  stepBackward: () => boolean;
  setExecutionMode: (mode: ExecutionMode) => void;
  toggleExecutionMode: () => void;
  startAutoplay: () => void;
  pauseAutoplay: () => void;
  toggleAutoplay: () => void;
  resetSimulation: () => void;
  setSpeed: (speed: ExecutionSpeed) => void;
  setSelectedComponent: (comp: ComponentId | null) => void;
  setHighlightedMemoryAddr: (addr: number | null) => void;
  setActiveTab: (tab: SupportingTab) => void;
  setInspectedSnapshot: (snap: CPUStateSnapshot | null) => void;
  clearInspectedSnapshot: () => void;
  setMemoryValue: (address: number, value: number) => void;
  clearMemory: () => void;
  loadSampleMemory: () => void;
}

export const useSimulatorStore = create<SimulatorState>((set, get) => {
  const engine = new CPUEngine();
  const defaultExp = EXPERIMENTS[0];
  engine.loadProgram(defaultExp.code);

  return {
    currentPage: 'dashboard',
    selectedExperiment: defaultExp,
    cpuEngine: engine,
    snapshot: engine.getSnapshot(),
    instructions: engine.getInstructions(),
    currentInstruction: engine.getCurrentInstruction(),
    lastResult: null,
    explanation: {
      before: 'Select an experiment and click "Next Step" to begin execution.',
      during: 'CPU is currently idle awaiting execution clock pulses.',
      after: 'Initial CPU state loaded. Registers and memory initialized.',
    },
    isPlaying: false,
    speed: 1,
    executionMode: 'instruction',
    clockPulse: false,
    autoplayTimerId: null,
    selectedComponent: null,
    highlightedMemoryAddr: null,
    activeTab: 'registers',
    inspectedSnapshot: null,
    lastMemoryAccess: null,

    navigateTo: (page: NavigationPage) => {
      const { autoplayTimerId } = get();
      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
      }
      set({ currentPage: page, isPlaying: false, autoplayTimerId: null });
    },

    selectExperiment: (experiment: Experiment) => {
      const { cpuEngine, autoplayTimerId } = get();
      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
      }

      cpuEngine.loadProgram(experiment.code);
      const snapshot = cpuEngine.getSnapshot();
      const instructions = cpuEngine.getInstructions();
      const currentInstruction = cpuEngine.getCurrentInstruction();

      set({
        selectedExperiment: experiment,
        snapshot,
        instructions,
        currentInstruction,
        lastResult: null,
        isPlaying: false,
        autoplayTimerId: null,
        selectedComponent: null,
        highlightedMemoryAddr: null,
        inspectedSnapshot: null,
        lastMemoryAccess: null,
        activeTab: 'registers',
        explanation: {
          before: `Loaded "${experiment.title}". Click "Next Step" to fetch the first instruction.`,
          during: 'Program counter (PC) is initialized to 0x00.',
          after: `Ready to execute ${instructions.length} instructions. Expected outcome: ${experiment.expectedOutcome}`,
        },
      });
    },

    setExecutionMode: (mode: ExecutionMode) => {
      set({ executionMode: mode });
    },

    toggleExecutionMode: () => {
      set((state) => ({
        executionMode: state.executionMode === 'instruction' ? 'micro' : 'instruction',
      }));
    },

    stepInstruction: () => {
      const { cpuEngine, isPlaying, autoplayTimerId, clockPulse } = get();
      if (cpuEngine.isExecutionHalted()) {
        if (isPlaying && autoplayTimerId !== null) {
          clearInterval(autoplayTimerId);
          set({ isPlaying: false, autoplayTimerId: null });
        }
        return false;
      }

      const result = cpuEngine.step();
      if (!result) {
        if (isPlaying && autoplayTimerId !== null) {
          clearInterval(autoplayTimerId);
          set({ isPlaying: false, autoplayTimerId: null });
        }
        return false;
      }

      const snapshot = cpuEngine.getSnapshot();
      const currentInstruction = cpuEngine.getCurrentInstruction();

      let targetMem: number | null = null;
      let memAccess: MemoryAccessEvent | null = null;

      if (result.instruction.opcode === 'LOAD' || result.instruction.opcode === 'STORE') {
        const isLoad = result.instruction.opcode === 'LOAD';
        const memOp = isLoad 
          ? result.instruction.operands[1] 
          : result.instruction.operands[0];
        
        if (memOp.type === 'MEMORY_DIRECT') {
          targetMem = memOp.value as number;
        } else if (memOp.type === 'MEMORY_INDIRECT') {
          targetMem = result.previousState.registers[memOp.value as keyof typeof result.previousState.registers];
        }

        if (targetMem !== null) {
          const val = isLoad ? snapshot.registers[result.instruction.operands[0].value as keyof typeof snapshot.registers] : snapshot.memory[targetMem];
          memAccess = {
            type: isLoad ? 'READ' : 'WRITE',
            address: targetMem,
            value: val,
          };
        }
      }

      const allRtl: string[] = [];
      const allControl: string[] = [];
      for (const step of result.microSteps) {
        if (step.rtlOperations) allRtl.push(...step.rtlOperations);
        if (step.controlSignals) allControl.push(...step.controlSignals);
      }

      set({
        snapshot,
        currentInstruction,
        lastResult: result,
        explanation: {
          ...result.explanation,
          rtlOperations: allRtl,
          controlSignals: Array.from(new Set(allControl)),
        },
        highlightedMemoryAddr: targetMem,
        lastMemoryAccess: memAccess,
        inspectedSnapshot: null,
        clockPulse: !clockPulse,
      });

      if (snapshot.isHalted && isPlaying && autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
        set({ isPlaying: false, autoplayTimerId: null });
      }

      return true;
    },

    stepMicro: () => {
      const { cpuEngine, isPlaying, autoplayTimerId, clockPulse } = get();
      if (cpuEngine.isExecutionHalted()) {
        if (isPlaying && autoplayTimerId !== null) {
          clearInterval(autoplayTimerId);
          set({ isPlaying: false, autoplayTimerId: null });
        }
        return false;
      }

      const microInfo = cpuEngine.stepMicro();
      if (!microInfo) {
        if (isPlaying && autoplayTimerId !== null) {
          clearInterval(autoplayTimerId);
          set({ isPlaying: false, autoplayTimerId: null });
        }
        return false;
      }

      const snapshot = cpuEngine.getSnapshot();
      const currentInstruction = cpuEngine.getCurrentInstruction();
      const lastResult = cpuEngine.getLastExecutionResult();

      // Check if memory was accessed during this micro-step
      let targetMem: number | null = null;
      let memAccess: MemoryAccessEvent | null = null;
      if (microInfo.stage === 'MEMORY' && currentInstruction) {
        if (currentInstruction.opcode === 'LOAD' || currentInstruction.opcode === 'STORE') {
          const isLoad = currentInstruction.opcode === 'LOAD';
          const memOp = isLoad ? currentInstruction.operands[1] : currentInstruction.operands[0];
          if (memOp.type === 'MEMORY_DIRECT') {
            targetMem = memOp.value as number;
          } else if (memOp.type === 'MEMORY_INDIRECT') {
            targetMem = snapshot.registers[memOp.value as keyof typeof snapshot.registers];
          }
          if (targetMem !== null) {
            memAccess = {
              type: isLoad ? 'READ' : 'WRITE',
              address: targetMem,
              value: snapshot.memory[targetMem] ?? 0,
            };
          }
        }
      }

      set({
        snapshot,
        currentInstruction,
        lastResult: lastResult || get().lastResult,
        explanation: {
          before: `T-State [${microInfo.tState}]: ${microInfo.subStageName}`,
          during: microInfo.description,
          after: `Hardware Cycle [${microInfo.index + 1}/${microInfo.total}]: State latched on clock pulse.`,
          rtlOperations: microInfo.rtlOperations,
          controlSignals: microInfo.controlSignals,
        },
        highlightedMemoryAddr: targetMem || get().highlightedMemoryAddr,
        lastMemoryAccess: memAccess || get().lastMemoryAccess,
        inspectedSnapshot: null,
        clockPulse: !clockPulse,
      });

      if (snapshot.isHalted && isPlaying && autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
        set({ isPlaying: false, autoplayTimerId: null });
      }

      return true;
    },

    stepForward: () => {
      const { executionMode, stepMicro, stepInstruction } = get();
      if (executionMode === 'micro') {
        return stepMicro();
      }
      return stepInstruction();
    },

    stepBackward: () => {
      const { cpuEngine, autoplayTimerId, isPlaying } = get();
      if (isPlaying && autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
        set({ isPlaying: false, autoplayTimerId: null });
      }

      const success = cpuEngine.stepBack();
      if (!success) {
        return false;
      }

      const snapshot = cpuEngine.getSnapshot();
      const currentInstruction = cpuEngine.getCurrentInstruction();
      const lastResult = cpuEngine.getLastExecutionResult();

      set({
        snapshot,
        currentInstruction,
        lastResult,
        inspectedSnapshot: null,
        explanation: lastResult ? lastResult.explanation : {
          before: 'Stepped back to previous state.',
          during: 'CPU state restored from snapshot history.',
          after: 'Registers and memory accurately rewound.',
        },
      });

      return true;
    },

    startAutoplay: () => {
      const { isPlaying, autoplayTimerId, speed, stepForward } = get();
      if (isPlaying) return;

      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
      }

      const intervalMs = SPEED_DELAYS[speed];
      const timerId = window.setInterval(() => {
        const canContinue = stepForward();
        if (!canContinue) {
          const { autoplayTimerId: currentTimer } = get();
          if (currentTimer !== null) clearInterval(currentTimer);
          set({ isPlaying: false, autoplayTimerId: null });
        }
      }, intervalMs);

      set({ isPlaying: true, autoplayTimerId: timerId, inspectedSnapshot: null });
    },

    pauseAutoplay: () => {
      const { autoplayTimerId } = get();
      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
      }
      set({ isPlaying: false, autoplayTimerId: null });
    },

    toggleAutoplay: () => {
      const { isPlaying, startAutoplay, pauseAutoplay } = get();
      if (isPlaying) {
        pauseAutoplay();
      } else {
        startAutoplay();
      }
    },

    resetSimulation: () => {
      const { cpuEngine, autoplayTimerId, selectedExperiment } = get();
      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
      }

      cpuEngine.reset();
      const snapshot = cpuEngine.getSnapshot();
      const instructions = cpuEngine.getInstructions();
      const currentInstruction = cpuEngine.getCurrentInstruction();

      set({
        snapshot,
        instructions,
        currentInstruction,
        lastResult: null,
        isPlaying: false,
        autoplayTimerId: null,
        selectedComponent: null,
        highlightedMemoryAddr: null,
        inspectedSnapshot: null,
        lastMemoryAccess: null,
        explanation: {
          before: `Simulation reset to initial state. Ready to run "${selectedExperiment?.title}".`,
          during: 'All registers, flags, and memory restored to starting values.',
          after: 'Program Counter at 0x00.',
        },
      });
    },

    setSpeed: (speed: ExecutionSpeed) => {
      const { isPlaying, startAutoplay, pauseAutoplay } = get();
      set({ speed });

      if (isPlaying) {
        pauseAutoplay();
        setTimeout(() => {
          startAutoplay();
        }, 50);
      }
    },

    setSelectedComponent: (comp: ComponentId | null) => {
      set({ 
        selectedComponent: comp,
        activeTab: comp ? 'inspector' : get().activeTab,
      });
    },

    setHighlightedMemoryAddr: (addr: number | null) => {
      set({ highlightedMemoryAddr: addr });
    },

    setActiveTab: (tab: SupportingTab) => {
      set({ activeTab: tab });
    },

    setInspectedSnapshot: (snap: CPUStateSnapshot | null) => {
      set({ inspectedSnapshot: snap });
    },

    clearInspectedSnapshot: () => {
      set({ inspectedSnapshot: null });
    },

    setMemoryValue: (address: number, value: number) => {
      const { cpuEngine } = get();
      const safeAddr = (address >>> 0) & 0xff;
      const safeVal = (value >>> 0) & 0xff;
      cpuEngine.setMemoryValue(safeAddr, safeVal);
      const snapshot = cpuEngine.getSnapshot();
      set({
        snapshot,
        highlightedMemoryAddr: safeAddr,
        lastMemoryAccess: {
          type: 'WRITE',
          address: safeAddr,
          value: safeVal,
        },
      });
    },

    clearMemory: () => {
      const { cpuEngine } = get();
      cpuEngine.clearMemory();
      const snapshot = cpuEngine.getSnapshot();
      set({
        snapshot,
        highlightedMemoryAddr: null,
        lastMemoryAccess: null,
      });
    },

    loadSampleMemory: () => {
      const { cpuEngine } = get();
      // Pre-load realistic data for demonstration
      const sampleMap: Record<number, number> = {
        0x10: 15,
        0x20: 42,
        0x25: 100,
        0x30: 88,
        0x40: 48,
        0x41: 75,
        0x42: 0,
      };
      Object.entries(sampleMap).forEach(([addr, val]) => {
        cpuEngine.setMemoryValue(Number(addr), val);
      });
      const snapshot = cpuEngine.getSnapshot();
      set({
        snapshot,
        highlightedMemoryAddr: 0x40,
        lastMemoryAccess: {
          type: 'WRITE',
          address: 0x40,
          value: 48,
        },
      });
    },
  };
});
