import { create } from 'zustand';
import { CPUEngine } from '../cpu/engine/CPUEngine';
import { InstructionParser } from '../cpu/instructions/parser';
import type { ComponentId, CPUFlags, CPUStateSnapshot, RegisterName } from '../cpu/types/cpu.types';
import type { EducationalExplanation, InstructionExecutionResult } from '../cpu/types/event.types';
import type { Instruction, Opcode } from '../cpu/types/instruction.types';
import { ADVANCED_SAMPLE_PROGRAMS } from '../data/advancedSamples';
import type { AdvancedSampleProgram } from '../data/advancedSamples';
import type { ExecutionMode, ExecutionSpeed, MemoryAccessEvent } from './simulatorStore';

export interface Watchpoint {
  id: string;
  type: 'register' | 'memory' | 'flag';
  target: string; // e.g. 'R0', 'ACC', '0x32', '50', 'carry', 'zero', 'overflow'
  condition?: 'change' | 'equals' | 'greater';
  targetValue?: number;
  prevValue: number | boolean;
  currValue: number | boolean;
  triggered: boolean;
  hitCount: number;
}

export interface TraceEntry {
  step: number;
  pc: number;
  raw: string;
  opcode: Opcode;
  stage: string;
  tState?: string;
  changedRegisters: Record<string, { before: number; after: number }>;
  changedFlags: Partial<Record<keyof CPUFlags, boolean>>;
  memoryAccess?: { type: 'READ' | 'WRITE'; address: number; value: number };
  cycle: number;
}

export interface PerformanceStats {
  totalInstructions: number;
  totalCycles: number;
  cpi: number;
  memoryReads: number;
  memoryWrites: number;
  branchesTotal: number;
  branchesTaken: number;
  opcodeDistribution: Record<string, number>;
}

export type AdvancedSubTab = 'registers' | 'ram' | 'flags' | 'watchpoints';
export type AdvancedMainTab = 'workbench' | 'pipeline' | 'trace' | 'stats';

const SPEED_DELAYS: Record<ExecutionSpeed, number> = {
  0.5: 1800,
  1: 1000,
  1.5: 600,
  2: 350,
};

interface AdvancedSimulatorState {
  // Source & Assembly
  sourceCode: string;
  selectedSample: AdvancedSampleProgram;
  assemblyErrors: string[];
  parsedInstructions: Instruction[];
  symbolTable: Record<string, number>;
  isAssembled: boolean;

  // CPU Engine & State
  cpuEngine: CPUEngine;
  snapshot: CPUStateSnapshot;
  instructions: Instruction[];
  currentInstruction: Instruction | null;
  lastResult: InstructionExecutionResult | null;
  explanation: EducationalExplanation | null;
  reverseSnapshotStack: CPUStateSnapshot[];

  // Execution Controls
  isPlaying: boolean;
  speed: ExecutionSpeed;
  executionMode: ExecutionMode;
  clockPulse: boolean;
  autoplayTimerId: number | null;
  selectedComponent: ComponentId | null;
  lastMemoryAccess: MemoryAccessEvent | null;

  // Debugging & Breakpoints
  breakpoints: Set<number>; // Instruction addresses
  watchpoints: Watchpoint[];
  breakpointHit: { address: number; instruction: string } | null;
  watchpointHit: Watchpoint | null;

  // Analytics & History
  executionTrace: TraceEntry[];
  performanceStats: PerformanceStats;

  // UI Navigation Tabs
  mainTab: AdvancedMainTab;
  subTab: AdvancedSubTab;
  highlightedMemoryAddr: number | null;

  // Actions
  setSourceCode: (code: string) => void;
  loadSample: (sampleId: string) => void;
  assembleCode: () => boolean;
  setMainTab: (tab: AdvancedMainTab) => void;
  setSubTab: (tab: AdvancedSubTab) => void;
  setExecutionMode: (mode: ExecutionMode) => void;
  setSpeed: (speed: ExecutionSpeed) => void;
  setSelectedComponent: (comp: ComponentId | null) => void;
  setHighlightedMemoryAddr: (addr: number | null) => void;

  // Simulation Steps
  stepInstruction: () => boolean;
  stepMicro: () => boolean;
  stepBack: () => boolean;
  startAutoplay: () => void;
  pauseAutoplay: () => void;
  toggleAutoplay: () => void;
  resetSimulation: () => void;

  // Breakpoints & Watchpoints
  toggleBreakpoint: (address: number) => void;
  clearBreakpoints: () => void;
  addWatchpoint: (watchpoint: Omit<Watchpoint, 'id' | 'prevValue' | 'currValue' | 'triggered' | 'hitCount'>) => void;
  removeWatchpoint: (id: string) => void;
  clearWatchpoints: () => void;

  // Pre-Run & Interactive Modifications
  setRegisterValue: (reg: RegisterName, value: number) => void;
  setMemoryValue: (address: number, value: number) => void;
  clearMemory: () => void;
}

const initialSample = ADVANCED_SAMPLE_PROGRAMS[0];

export const useAdvancedSimulatorStore = create<AdvancedSimulatorState>((set, get) => {
  const engine = new CPUEngine();
  const parseResult = InstructionParser.parse(initialSample.code);
  engine.loadProgram(parseResult.instructions);

  const initialStats: PerformanceStats = {
    totalInstructions: 0,
    totalCycles: 0,
    cpi: 1.0,
    memoryReads: 0,
    memoryWrites: 0,
    branchesTotal: 0,
    branchesTaken: 0,
    opcodeDistribution: {},
  };

  return {
    sourceCode: initialSample.code,
    selectedSample: initialSample,
    assemblyErrors: parseResult.errors,
    parsedInstructions: parseResult.instructions,
    symbolTable: parseResult.labels,
    isAssembled: parseResult.errors.length === 0,

    cpuEngine: engine,
    snapshot: engine.getSnapshot(),
    instructions: engine.getInstructions(),
    currentInstruction: engine.getCurrentInstruction(),
    lastResult: null,
    explanation: {
      before: 'Program assembled and loaded. Ready for execution.',
      during: 'CPU is waiting for clock pulses.',
      after: 'All registers and memory ready.',
    },
    reverseSnapshotStack: [],

    isPlaying: false,
    speed: 1,
    executionMode: 'instruction',
    clockPulse: false,
    autoplayTimerId: null,
    selectedComponent: null,
    lastMemoryAccess: null,

    breakpoints: new Set<number>(),
    watchpoints: [],
    breakpointHit: null,
    watchpointHit: null,

    executionTrace: [],
    performanceStats: initialStats,

    mainTab: 'workbench',
    subTab: 'registers',
    highlightedMemoryAddr: null,

    setSourceCode: (code: string) => {
      set({ sourceCode: code });
    },

    loadSample: (sampleId: string) => {
      const { pauseAutoplay } = get();
      pauseAutoplay();

      const sample = ADVANCED_SAMPLE_PROGRAMS.find(s => s.id === sampleId) || initialSample;
      const parseResult = InstructionParser.parse(sample.code);

      const engine = new CPUEngine();
      if (parseResult.errors.length === 0) {
        engine.loadProgram(parseResult.instructions);
      }

      set({
        sourceCode: sample.code,
        selectedSample: sample,
        assemblyErrors: parseResult.errors,
        parsedInstructions: parseResult.instructions,
        symbolTable: parseResult.labels,
        isAssembled: parseResult.errors.length === 0,
        cpuEngine: engine,
        snapshot: engine.getSnapshot(),
        instructions: engine.getInstructions(),
        currentInstruction: engine.getCurrentInstruction(),
        lastResult: null,
        reverseSnapshotStack: [],
        breakpointHit: null,
        watchpointHit: null,
        executionTrace: [],
        performanceStats: { ...initialStats },
      });
    },

    assembleCode: () => {
      const { sourceCode, pauseAutoplay } = get();
      pauseAutoplay();

      const parseResult = InstructionParser.parse(sourceCode);
      if (parseResult.errors.length > 0) {
        set({
          assemblyErrors: parseResult.errors,
          isAssembled: false,
        });
        return false;
      }

      const engine = new CPUEngine();
      engine.loadProgram(parseResult.instructions);

      set({
        assemblyErrors: [],
        parsedInstructions: parseResult.instructions,
        symbolTable: parseResult.labels,
        isAssembled: true,
        cpuEngine: engine,
        snapshot: engine.getSnapshot(),
        instructions: engine.getInstructions(),
        currentInstruction: engine.getCurrentInstruction(),
        lastResult: null,
        reverseSnapshotStack: [],
        breakpointHit: null,
        watchpointHit: null,
        executionTrace: [],
        performanceStats: { ...initialStats },
      });

      return true;
    },

    setMainTab: (tab: AdvancedMainTab) => set({ mainTab: tab }),
    setSubTab: (tab: AdvancedSubTab) => set({ subTab: tab }),
    setExecutionMode: (mode: ExecutionMode) => set({ executionMode: mode }),
    setSpeed: (speed: ExecutionSpeed) => set({ speed }),
    setSelectedComponent: (comp: ComponentId | null) => set({ selectedComponent: comp }),
    setHighlightedMemoryAddr: (addr: number | null) => set({ highlightedMemoryAddr: addr }),

    toggleBreakpoint: (address: number) => {
      set((state) => {
        const next = new Set(state.breakpoints);
        if (next.has(address)) {
          next.delete(address);
        } else {
          next.add(address);
        }
        return { breakpoints: next };
      });
    },

    clearBreakpoints: () => set({ breakpoints: new Set<number>() }),

    addWatchpoint: (wpData) => {
      set((state) => {
        const newWp: Watchpoint = {
          ...wpData,
          id: `wp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          prevValue: 0,
          currValue: 0,
          triggered: false,
          hitCount: 0,
        };

        // Initialize current value
        const { snapshot } = state;
        if (newWp.type === 'register') {
          newWp.currValue = snapshot.registers[newWp.target as RegisterName] ?? 0;
          newWp.prevValue = newWp.currValue;
        } else if (newWp.type === 'flag') {
          const flagKey = newWp.target.toLowerCase() as keyof CPUFlags;
          newWp.currValue = snapshot.flags[flagKey] ?? false;
          newWp.prevValue = newWp.currValue;
        } else if (newWp.type === 'memory') {
          const addr = parseInt(newWp.target, 16) || parseInt(newWp.target, 10) || 0;
          newWp.currValue = snapshot.memory[addr] ?? 0;
          newWp.prevValue = newWp.currValue;
        }

        return { watchpoints: [...state.watchpoints, newWp] };
      });
    },

    removeWatchpoint: (id: string) => {
      set((state) => ({
        watchpoints: state.watchpoints.filter(w => w.id !== id),
      }));
    },

    clearWatchpoints: () => set({ watchpoints: [], watchpointHit: null }),

    setRegisterValue: (reg: RegisterName, value: number) => {
      const { cpuEngine } = get();
      const clamped = Math.max(0, Math.min(255, value & 0xff));
      cpuEngine.setRegister(reg, clamped);
      set({
        snapshot: cpuEngine.getSnapshot(),
        explanation: {
          before: `Register ${reg} manually initialized to ${clamped} (0x${clamped.toString(16).padStart(2, '0').toUpperCase()}).`,
          during: 'Manual pre-run register injection.',
          after: `Current register file updated.`,
        },
      });
    },

    setMemoryValue: (address: number, value: number) => {
      const { cpuEngine } = get();
      const clampedAddr = Math.max(0, Math.min(255, address & 0xff));
      const clampedVal = Math.max(0, Math.min(255, value & 0xff));
      cpuEngine.setMemoryValue(clampedAddr, clampedVal);
      set({
        snapshot: cpuEngine.getSnapshot(),
        lastMemoryAccess: {
          type: 'WRITE',
          address: clampedAddr,
          value: clampedVal,
        },
      });
    },

    clearMemory: () => {
      const { cpuEngine } = get();
      cpuEngine.clearMemory();
      set({
        snapshot: cpuEngine.getSnapshot(),
        lastMemoryAccess: null,
      });
    },

    stepInstruction: () => {
      const { cpuEngine, snapshot: beforeSnap, breakpoints, watchpoints, pauseAutoplay, reverseSnapshotStack, performanceStats } = get();

      if (cpuEngine.isExecutionHalted()) {
        pauseAutoplay();
        return false;
      }

      // 1. Check Breakpoint at current PC before execution
      const currentPC = beforeSnap.registers.PC;
      if (breakpoints.has(currentPC)) {
        const inst = cpuEngine.getCurrentInstruction();
        pauseAutoplay();
        set({
          breakpointHit: {
            address: currentPC,
            instruction: inst ? inst.raw : `PC: 0x${currentPC.toString(16).padStart(2, '0')}`,
          },
        });
        // Remove hit breakpoint from immediate trigger so clicking Next Step advances past it
        const nextBreakpoints = new Set(breakpoints);
        nextBreakpoints.delete(currentPC);
        set({ breakpoints: nextBreakpoints });
        return false;
      }

      // Push current snapshot for Step Back
      const newStack = [...reverseSnapshotStack, beforeSnap];
      if (newStack.length > 50) newStack.shift();

      const result = cpuEngine.step();
      if (!result) {
        pauseAutoplay();
        return false;
      }

      const afterSnap = result.newState;

      // Track memory event if any
      let memEvent: MemoryAccessEvent | null = null;
      if (result.instruction.opcode === 'LOAD') {
        memEvent = {
          type: 'READ',
          address: afterSnap.registers.MAR,
          value: afterSnap.registers.MDR,
        };
      } else if (result.instruction.opcode === 'STORE') {
        memEvent = {
          type: 'WRITE',
          address: afterSnap.registers.MAR,
          value: afterSnap.registers.MDR,
        };
      }

      // Check Watchpoints
      let triggeredWp: Watchpoint | null = null;
      const updatedWatchpoints = watchpoints.map((wp) => {
        let currentVal: number | boolean = wp.currValue;
        if (wp.type === 'register') {
          currentVal = afterSnap.registers[wp.target as RegisterName] ?? 0;
        } else if (wp.type === 'flag') {
          currentVal = afterSnap.flags[wp.target.toLowerCase() as keyof CPUFlags] ?? false;
        } else if (wp.type === 'memory') {
          const addr = parseInt(wp.target, 16) || parseInt(wp.target, 10) || 0;
          currentVal = afterSnap.memory[addr] ?? 0;
        }

        let isTriggered = false;
        if (wp.condition === 'equals' && wp.targetValue !== undefined) {
          isTriggered = Number(currentVal) === Number(wp.targetValue);
        } else if (wp.condition === 'greater' && wp.targetValue !== undefined) {
          isTriggered = Number(currentVal) > Number(wp.targetValue);
        } else {
          // Default condition: on change
          isTriggered = currentVal !== wp.currValue;
        }

        if (isTriggered && !triggeredWp) {
          triggeredWp = { ...wp, currValue: currentVal, triggered: true, hitCount: wp.hitCount + 1 };
        }

        return {
          ...wp,
          prevValue: wp.currValue,
          currValue: currentVal,
          triggered: isTriggered,
          hitCount: isTriggered ? wp.hitCount + 1 : wp.hitCount,
        };
      });

      if (triggeredWp) {
        pauseAutoplay();
      }

      // Trace entry & Performance metrics
      const regDiff: Record<string, { before: number; after: number }> = {};
      (Object.keys(afterSnap.registers) as RegisterName[]).forEach((reg) => {
        if (beforeSnap.registers[reg] !== afterSnap.registers[reg]) {
          regDiff[reg] = {
            before: beforeSnap.registers[reg],
            after: afterSnap.registers[reg],
          };
        }
      });

      const flagDiff: Partial<Record<keyof CPUFlags, boolean>> = {};
      (Object.keys(afterSnap.flags) as (keyof CPUFlags)[]).forEach((flg) => {
        if (beforeSnap.flags[flg] !== afterSnap.flags[flg]) {
          flagDiff[flg] = afterSnap.flags[flg];
        }
      });

      const newTraceEntry: TraceEntry = {
        step: afterSnap.instructionCount,
        pc: beforeSnap.registers.PC,
        raw: result.instruction.raw,
        opcode: result.instruction.opcode,
        stage: afterSnap.stage,
        changedRegisters: regDiff,
        changedFlags: flagDiff,
        memoryAccess: memEvent || undefined,
        cycle: afterSnap.cycleCount,
      };

      // Update performance stats
      const opc = result.instruction.opcode;
      const nextOpDist = { ...performanceStats.opcodeDistribution };
      nextOpDist[opc] = (nextOpDist[opc] || 0) + 1;

      const isBranch = ['JMP', 'JZ', 'JNZ'].includes(opc);
      const isBranchTaken = isBranch && afterSnap.registers.PC !== beforeSnap.registers.PC + 1;

      const updatedStats: PerformanceStats = {
        totalInstructions: afterSnap.instructionCount,
        totalCycles: afterSnap.cycleCount,
        cpi: Number((afterSnap.cycleCount / Math.max(1, afterSnap.instructionCount)).toFixed(2)),
        memoryReads: performanceStats.memoryReads + (opc === 'LOAD' ? 1 : 0),
        memoryWrites: performanceStats.memoryWrites + (opc === 'STORE' ? 1 : 0),
        branchesTotal: performanceStats.branchesTotal + (isBranch ? 1 : 0),
        branchesTaken: performanceStats.branchesTaken + (isBranchTaken ? 1 : 0),
        opcodeDistribution: nextOpDist,
      };

      set({
        snapshot: afterSnap,
        lastResult: result,
        currentInstruction: cpuEngine.getCurrentInstruction(),
        explanation: result.explanation,
        clockPulse: true,
        lastMemoryAccess: memEvent,
        reverseSnapshotStack: newStack,
        watchpoints: updatedWatchpoints,
        watchpointHit: triggeredWp,
        executionTrace: [newTraceEntry, ...get().executionTrace].slice(0, 100),
        performanceStats: updatedStats,
      });

      setTimeout(() => set({ clockPulse: false }), 200);

      if (afterSnap.isHalted) {
        pauseAutoplay();
      }

      return true;
    },

    stepMicro: () => {
      const { cpuEngine, pauseAutoplay, reverseSnapshotStack } = get();

      if (cpuEngine.isExecutionHalted()) {
        pauseAutoplay();
        return false;
      }

      const beforeSnap = get().snapshot;
      const microInfo = cpuEngine.stepMicro();
      if (!microInfo) {
        pauseAutoplay();
        return false;
      }

      const afterSnap = cpuEngine.getSnapshot();

      // Push snapshot on T0 / FETCH to enable step back
      let newStack = reverseSnapshotStack;
      if (microInfo.tState === 'T0') {
        newStack = [...reverseSnapshotStack, beforeSnap];
        if (newStack.length > 50) newStack.shift();
      }

      set({
        snapshot: afterSnap,
        lastResult: cpuEngine.getLastExecutionResult(),
        currentInstruction: cpuEngine.getCurrentInstruction(),
        clockPulse: true,
        reverseSnapshotStack: newStack,
      });

      setTimeout(() => set({ clockPulse: false }), 150);

      if (afterSnap.isHalted) {
        pauseAutoplay();
      }

      return true;
    },

    stepBack: () => {
      const { reverseSnapshotStack, cpuEngine, pauseAutoplay } = get();
      pauseAutoplay();

      if (reverseSnapshotStack.length === 0) {
        return false;
      }

      const newStack = [...reverseSnapshotStack];
      const previousSnapshot = newStack.pop()!;

      cpuEngine.restoreSnapshot(previousSnapshot);

      set({
        snapshot: previousSnapshot,
        reverseSnapshotStack: newStack,
        currentInstruction: cpuEngine.getCurrentInstruction(),
        lastResult: cpuEngine.getLastExecutionResult(),
        breakpointHit: null,
        watchpointHit: null,
      });

      return true;
    },

    startAutoplay: () => {
      const { isPlaying, speed, stepInstruction, stepMicro, executionMode } = get();
      if (isPlaying) return;

      const delay = SPEED_DELAYS[speed] || 1000;
      const timerId = window.setInterval(() => {
        const canContinue = executionMode === 'instruction' ? stepInstruction() : stepMicro();
        if (!canContinue) {
          get().pauseAutoplay();
        }
      }, delay);

      set({ isPlaying: true, autoplayTimerId: timerId });
    },

    pauseAutoplay: () => {
      const { autoplayTimerId } = get();
      if (autoplayTimerId !== null) {
        clearInterval(autoplayTimerId);
        set({ isPlaying: false, autoplayTimerId: null });
      }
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
      const { cpuEngine, pauseAutoplay, parsedInstructions } = get();
      pauseAutoplay();

      cpuEngine.loadProgram(parsedInstructions);

      set({
        snapshot: cpuEngine.getSnapshot(),
        currentInstruction: cpuEngine.getCurrentInstruction(),
        lastResult: null,
        reverseSnapshotStack: [],
        breakpointHit: null,
        watchpointHit: null,
        lastMemoryAccess: null,
        executionTrace: [],
        performanceStats: { ...initialStats },
      });
    },
  };
});
