import { ALU } from '../alu/ALU';
import { InstructionParser } from '../instructions/parser';
import { Memory } from '../memory/Memory';
import { RegisterFile } from '../registers/RegisterFile';
import type {
  ActiveBus,
  ComponentId,
  CPUFlags,
  CPUStateSnapshot,
  ExecutionStage,
  MicroStepInfo,
  RegisterName,
} from '../types/cpu.types';
import type { EducationalExplanation, InstructionExecutionResult, MicroStepEvent } from '../types/event.types';
import type { Instruction } from '../types/instruction.types';
import { ControlUnit } from './ControlUnit';
import { ExecutionHistory } from './ExecutionHistory';
import { ExplanationGenerator } from './explanationGenerator';

interface PendingInstructionExecution {
  instruction: Instruction;
  beforeSnapshot: CPUStateSnapshot;
  afterRegisters: Record<RegisterName, number>;
  afterMemory: number[];
  afterFlags: CPUFlags;
  nextPC: number;
  halted: boolean;
  microSteps: MicroStepEvent[];
  explanation: EducationalExplanation;
}

export class CPUEngine {
  private registers: RegisterFile;
  private memory: Memory;
  private alu: ALU;
  private controlUnit: ControlUnit;
  private history: ExecutionHistory;

  private flags: CPUFlags = { zero: false, carry: false, negative: false, overflow: false };
  private stage: ExecutionStage = 'IDLE';
  private instructions: Instruction[] = [];
  private isHalted: boolean = false;
  private cycleCount: number = 0;
  private instructionCount: number = 0;
  private activeComponents: ComponentId[] = [];
  private activeBuses: ActiveBus[] = [];
  private lastError: string | null = null;
  private initialSnapshot: CPUStateSnapshot | null = null;
  private lastExecutionResult: InstructionExecutionResult | null = null;

  // Micro-stepping state
  private pendingExecution: PendingInstructionExecution | null = null;
  private currentMicroStepIndex: number = -1;
  private activeMicroStepInfo: MicroStepInfo | null = null;

  constructor() {
    this.registers = new RegisterFile();
    this.memory = new Memory();
    this.alu = new ALU();
    this.controlUnit = new ControlUnit();
    this.history = new ExecutionHistory();
    this.reset();
  }

  /**
   * Load assembly program source into CPU.
   * Parses code, resets registers and memory, establishes initial snapshot.
   */
  public loadProgram(sourceOrInstructions: string | Instruction[]): {
    success: boolean;
    errors: string[];
    instructionCount: number;
  } {
    let parsedInstructions: Instruction[] = [];
    let errors: string[] = [];

    if (typeof sourceOrInstructions === 'string') {
      const parseResult = InstructionParser.parse(sourceOrInstructions);
      parsedInstructions = parseResult.instructions;
      errors = parseResult.errors;
    } else {
      parsedInstructions = sourceOrInstructions;
    }

    if (errors.length > 0) {
      return { success: false, errors, instructionCount: 0 };
    }

    this.instructions = parsedInstructions;
    this.reset();

    // Take initial snapshot for Reset function
    this.initialSnapshot = this.getSnapshot();

    return {
      success: true,
      errors: [],
      instructionCount: this.instructions.length,
    };
  }

  /**
   * Prepares execution outcome and micro-steps for the instruction at PC without committing changes yet.
   */
  private preparePendingExecution(): PendingInstructionExecution | null {
    if (this.isHalted) {
      return null;
    }

    const currentPC = this.registers.get('PC');
    if (currentPC >= this.instructions.length) {
      this.isHalted = true;
      this.stage = 'HALTED';
      return null;
    }

    const currentInstruction = this.instructions[currentPC];
    const beforeSnapshot = this.getSnapshot();

    const targetRegs = { ...this.registers.getAll() };
    const targetMem = this.memory.getDump();
    let newFlags = { ...this.flags };
    let nextPC = currentPC + 1;
    let halted = false;

    // Simulate IR register receiving PC address during fetch
    targetRegs.IR = currentPC;

    switch (currentInstruction.opcode) {
      case 'MOV': {
        const destReg = currentInstruction.operands[0].value as RegisterName;
        let valueToMove = 0;
        if (currentInstruction.operands[1].type === 'REGISTER') {
          valueToMove = targetRegs[currentInstruction.operands[1].value as RegisterName];
        } else {
          valueToMove = currentInstruction.operands[1].value as number;
        }
        targetRegs[destReg] = valueToMove;
        break;
      }

      case 'LOAD': {
        const destReg = currentInstruction.operands[0].value as RegisterName;
        let targetAddr = 0;
        if (currentInstruction.operands[1].type === 'MEMORY_INDIRECT') {
          targetAddr = targetRegs[currentInstruction.operands[1].value as RegisterName];
        } else {
          targetAddr = currentInstruction.operands[1].value as number;
        }
        targetAddr = (targetAddr >>> 0) & 0xff;
        targetRegs.MAR = targetAddr;
        const memVal = targetMem[targetAddr] !== undefined ? targetMem[targetAddr] : 0;
        targetRegs.MDR = memVal;
        targetRegs[destReg] = memVal;
        break;
      }

      case 'STORE': {
        let targetAddr = 0;
        if (currentInstruction.operands[0].type === 'MEMORY_INDIRECT') {
          targetAddr = targetRegs[currentInstruction.operands[0].value as RegisterName];
        } else {
          targetAddr = currentInstruction.operands[0].value as number;
        }
        targetAddr = (targetAddr >>> 0) & 0xff;

        let srcVal = 0;
        if (currentInstruction.operands[1].type === 'REGISTER') {
          srcVal = targetRegs[currentInstruction.operands[1].value as RegisterName];
        } else {
          srcVal = (currentInstruction.operands[1].value as number) & 0xff;
        }

        targetRegs.MAR = targetAddr;
        targetRegs.MDR = srcVal;
        targetMem[targetAddr] = srcVal;
        break;
      }

      case 'ADD':
      case 'SUB':
      case 'AND':
      case 'OR':
      case 'XOR': {
        const destReg = currentInstruction.operands[0].value as RegisterName;
        const opA = targetRegs[destReg];
        let opB = 0;
        if (currentInstruction.operands[1].type === 'REGISTER') {
          opB = targetRegs[currentInstruction.operands[1].value as RegisterName];
        } else {
          opB = currentInstruction.operands[1].value as number;
        }

        const aluRes = this.alu.execute(currentInstruction.opcode, opA, opB, this.flags);
        targetRegs[destReg] = aluRes.value;
        newFlags = aluRes.flags;
        break;
      }

      case 'INC':
      case 'DEC':
      case 'NOT': {
        const destReg = currentInstruction.operands[0].value as RegisterName;
        const opA = targetRegs[destReg];
        const aluRes = this.alu.execute(currentInstruction.opcode, opA, 0, this.flags);
        targetRegs[destReg] = aluRes.value;
        newFlags = aluRes.flags;
        break;
      }

      case 'JMP': {
        nextPC = currentInstruction.operands[0].value as number;
        break;
      }

      case 'JZ': {
        if (this.flags.zero) {
          nextPC = currentInstruction.operands[0].value as number;
        }
        break;
      }

      case 'JNZ': {
        if (!this.flags.zero) {
          nextPC = currentInstruction.operands[0].value as number;
        }
        break;
      }

      case 'HALT': {
        halted = true;
        break;
      }
    }

    targetRegs.PC = nextPC;

    const afterSnapshot: CPUStateSnapshot = {
      registers: targetRegs,
      irString: currentInstruction.raw,
      flags: newFlags,
      stage: halted || nextPC >= this.instructions.length ? 'HALTED' : 'WRITE_BACK',
      memory: targetMem,
      isHalted: halted || nextPC >= this.instructions.length,
      cycleCount: this.cycleCount + 4,
      instructionCount: this.instructionCount + 1,
      activeComponents: [],
      activeBuses: [],
      lastError: null,
    };

    const microSteps = this.controlUnit.generateMicroSteps(
      currentInstruction,
      beforeSnapshot,
      afterSnapshot
    );

    const explanation = ExplanationGenerator.generate(
      currentInstruction,
      beforeSnapshot,
      afterSnapshot
    );

    return {
      instruction: currentInstruction,
      beforeSnapshot,
      afterRegisters: targetRegs,
      afterMemory: targetMem,
      afterFlags: newFlags,
      nextPC,
      halted,
      microSteps,
      explanation,
    };
  }

  /**
   * Finalize and commit a pending instruction execution to the engine state.
   */
  private finalizePendingExecution(pending: PendingInstructionExecution, fromMicroStep = false): InstructionExecutionResult {
    this.registers.setAll(pending.afterRegisters);
    this.memory.loadDump(pending.afterMemory);
    this.flags = { ...pending.afterFlags };
    this.isHalted = pending.halted || pending.nextPC >= this.instructions.length;
    this.stage = this.isHalted ? 'HALTED' : 'WRITE_BACK';
    if (!fromMicroStep) {
      this.cycleCount += 4;
    }
    this.instructionCount++;

    const componentSet = new Set<ComponentId>();
    const busList: ActiveBus[] = [];

    for (const step of pending.microSteps) {
      for (const comp of step.activeComponents) {
        componentSet.add(comp);
      }
      for (const bus of step.activeBuses) {
        busList.push(bus);
      }
    }

    this.activeComponents = Array.from(componentSet);
    this.activeBuses = busList;

    const result: InstructionExecutionResult = {
      instruction: pending.instruction,
      microSteps: pending.microSteps,
      explanation: pending.explanation,
      previousState: pending.beforeSnapshot,
      newState: this.getSnapshot(),
      isHalted: this.isHalted,
      cycleDuration: 4,
    };

    this.history.push(pending.beforeSnapshot, result);
    this.lastExecutionResult = result;
    this.pendingExecution = null;
    this.currentMicroStepIndex = -1;

    return result;
  }

  /**
   * Execute one full instruction at current PC adhering to Harvard architecture.
   */
  public step(): InstructionExecutionResult | null {
    if (this.isHalted) {
      return null;
    }

    if (!this.pendingExecution) {
      this.pendingExecution = this.preparePendingExecution();
      if (!this.pendingExecution) {
        return null;
      }
    }

    return this.finalizePendingExecution(this.pendingExecution);
  }

  /**
   * Execute one micro-step (clock cycle / T-state) of the current instruction.
   * Enables observing FETCH, DECODE, EXECUTE, MEMORY, and WRITE-BACK in real time.
   */
  public stepMicro(): MicroStepInfo | null {
    if (this.isHalted) {
      return null;
    }

    if (!this.pendingExecution) {
      this.pendingExecution = this.preparePendingExecution();
      if (!this.pendingExecution) {
        return null;
      }
      this.currentMicroStepIndex = 0;
    }

    const currentStep = this.pendingExecution.microSteps[this.currentMicroStepIndex];
    if (!currentStep) {
      return null;
    }

    this.stage = currentStep.stage;
    this.activeComponents = [...currentStep.activeComponents];
    this.activeBuses = [...currentStep.activeBuses];
    this.cycleCount++;

    const info: MicroStepInfo = {
      index: this.currentMicroStepIndex,
      total: this.pendingExecution.microSteps.length,
      stage: currentStep.stage,
      tState: currentStep.tState,
      subStageName: currentStep.subStageName || '',
      description: currentStep.description,
      rtlOperations: currentStep.rtlOperations || [],
      controlSignals: currentStep.controlSignals || [],
      activeComponents: [...currentStep.activeComponents],
      activeBuses: [...currentStep.activeBuses],
    };
    this.activeMicroStepInfo = info;

    // Real-time hardware register, flag and memory updates during micro-stages
    const op = this.pendingExecution.instruction.opcode;
    if (['ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT'].includes(op) && (currentStep.stage === 'EXECUTE' || currentStep.stage === 'WRITE_BACK')) {
      this.flags = { ...this.pendingExecution.afterFlags };
    }

    if (currentStep.stage === 'FETCH') {
      this.registers.set('IR', this.registers.get('PC'));
    } else if (currentStep.stage === 'EXECUTE') {
      if (op === 'LOAD' || op === 'STORE') {
        this.registers.set('MAR', this.pendingExecution.afterRegisters.MAR);
      }
      if (op === 'STORE') {
        this.registers.set('MDR', this.pendingExecution.afterRegisters.MDR);
      }
    } else if (currentStep.stage === 'MEMORY') {
      if (op === 'LOAD' || op === 'STORE') {
        this.registers.set('MAR', this.pendingExecution.afterRegisters.MAR);
        this.registers.set('MDR', this.pendingExecution.afterRegisters.MDR);
      }
      if (op === 'STORE') {
        this.memory.write(this.pendingExecution.afterRegisters.MAR, this.pendingExecution.afterRegisters.MDR);
      }
    }

    // Check if we reached the final micro-step of this instruction
    if (this.currentMicroStepIndex >= this.pendingExecution.microSteps.length - 1) {
      this.finalizePendingExecution(this.pendingExecution, true);
      this.activeMicroStepInfo = info;
    } else {
      this.currentMicroStepIndex++;
    }

    return info;
  }

  public setMemoryValue(address: number, value: number): void {
    this.memory.write(address, value);
    if (this.pendingExecution) {
      this.pendingExecution = null;
      this.currentMicroStepIndex = -1;
    }
  }

  public clearMemory(): void {
    this.memory.reset();
    if (this.pendingExecution) {
      this.pendingExecution = null;
      this.currentMicroStepIndex = -1;
    }
  }

  public loadMemoryDump(dump: number[]): void {
    this.memory.loadDump(dump);
    if (this.pendingExecution) {
      this.pendingExecution = null;
      this.currentMicroStepIndex = -1;
    }
  }

  public stepBack(): boolean {
    const entry = this.history.pop();
    if (!entry) {
      return false;
    }

    this.restoreSnapshot(entry.state);
    this.lastExecutionResult = entry.result || null;
    this.pendingExecution = null;
    this.currentMicroStepIndex = -1;
    this.activeMicroStepInfo = null;
    return true;
  }

  public reset(): void {
    this.pendingExecution = null;
    this.currentMicroStepIndex = -1;
    this.activeMicroStepInfo = null;

    if (this.initialSnapshot) {
      this.restoreSnapshot(this.initialSnapshot);
      this.history.clear();
      this.lastExecutionResult = null;
      return;
    }

    this.registers.reset();
    this.memory.reset();
    this.flags = { zero: false, carry: false, negative: false, overflow: false };
    this.stage = 'IDLE';
    this.isHalted = false;
    this.cycleCount = 0;
    this.instructionCount = 0;
    this.activeComponents = [];
    this.activeBuses = [];
    this.lastError = null;
    this.history.clear();
    this.lastExecutionResult = null;
  }

  public restoreSnapshot(snapshot: CPUStateSnapshot): void {
    this.registers.setAll(snapshot.registers);
    this.memory.loadDump(snapshot.memory);
    this.flags = { ...snapshot.flags };
    this.stage = snapshot.stage;
    this.isHalted = snapshot.isHalted;
    this.cycleCount = snapshot.cycleCount;
    this.instructionCount = snapshot.instructionCount;
    this.activeComponents = [...snapshot.activeComponents];
    this.activeBuses = [...snapshot.activeBuses];
    this.lastError = snapshot.lastError;
    this.activeMicroStepInfo = snapshot.microStep || null;
    this.pendingExecution = null;
    this.currentMicroStepIndex = -1;
  }

  public getSnapshot(): CPUStateSnapshot {
    const pc = this.registers.get('PC');
    const irInst = this.instructions[pc] || (pc > 0 && this.instructions[pc - 1]) || null;

    return {
      registers: this.registers.getAll(),
      irString: irInst ? irInst.raw : 'NOP',
      flags: { ...this.flags },
      stage: this.stage,
      memory: this.memory.getDump(),
      isHalted: this.isHalted,
      cycleCount: this.cycleCount,
      instructionCount: this.instructionCount,
      activeComponents: [...this.activeComponents],
      activeBuses: [...this.activeBuses],
      lastError: this.lastError,
      microStep: this.activeMicroStepInfo,
    };
  }

  public getInstructions(): Instruction[] {
    return [...this.instructions];
  }

  public getCurrentInstruction(): Instruction | null {
    const pc = this.registers.get('PC');
    return this.instructions[pc] || null;
  }

  public getLastExecutionResult(): InstructionExecutionResult | null {
    return this.lastExecutionResult;
  }

  public getHistoryLength(): number {
    return this.history.getLength();
  }

  public isExecutionHalted(): boolean {
    return this.isHalted;
  }

  public setMemory(address: number, value: number): void {
    this.memory.write(address, value);
  }

  public getMemoryDump(): number[] {
    return this.memory.getDump();
  }

  public setRegister(reg: RegisterName, value: number): void {
    this.registers.set(reg, value);
  }
}
