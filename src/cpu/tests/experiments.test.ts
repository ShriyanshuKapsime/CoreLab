import { describe, expect, it } from 'vitest';
import { CPUEngine } from '../engine/CPUEngine';
import { EXPERIMENTS } from '../../data/experiments';

describe('Predefined Educational Experiments Verification', () => {
  it('executes Experiment 01 (Basic Addition) successfully', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-01')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    const loadResult = cpu.loadProgram(exp.code);
    expect(loadResult.success).toBe(true);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 20) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // 18 + 24 = 42
    expect(snap.registers.R0).toBe(42);
    expect(snap.registers.R1).toBe(24);
    expect(snap.flags.zero).toBe(false);
    expect(snap.flags.carry).toBe(false);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Experiment 02 (Register Operations) successfully', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-02')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 30) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // Swapped: R0 was 45 now 90; R1 was 90 now 45; ACC has 90
    expect(snap.registers.R0).toBe(90);
    expect(snap.registers.R1).toBe(45);
    expect(snap.registers.R2).toBe(45);
    expect(snap.registers.ACC).toBe(90);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Experiment 03 (RAM Load & Store) successfully', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-03')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 30) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // RAM[0x20] stores 100, RAM[0x21] stores 200
    expect(snap.memory[0x20]).toBe(100);
    expect(snap.memory[0x21]).toBe(200);
    // R2 loaded 100, then ADD R2, R1 (100 + 200 = 300; 300 % 256 = 44, C=1)
    expect(snap.registers.R2).toBe(44);
    expect(snap.flags.carry).toBe(true);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Experiment 04 (Fetch-Decode-Execute Cycle & Branching) successfully', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-04')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 50) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // Loop ran 3 times adding 10 -> R1 = 30; R0 reached 0
    expect(snap.registers.R0).toBe(0);
    expect(snap.registers.R1).toBe(30);
    expect(snap.flags.zero).toBe(true);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Experiment 05 (8-Bit Overflow & Status Flags) successfully', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-05')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 30) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // R0: 254 -> 255 -> 0 (overflowed C=1, Z=1)
    expect(snap.registers.R0).toBe(0);
    // R1: 5 - 10 = 251 (negative sign bit set, borrow C=1)
    expect(snap.registers.R1).toBe(251);
    expect(snap.flags.negative).toBe(true);
    expect(snap.flags.carry).toBe(true);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Conditional Jump (exp-cond-jump) with Data RAM storage', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-cond-jump')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    const res = cpu.loadProgram(exp.code);
    expect(res.success).toBe(true);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 30) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    expect(snap.flags.zero).toBe(true);
    expect(snap.registers.R2).toBe(1);
    expect(snap.memory[0x10]).toBe(1);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Countdown Loop (exp-countdown) and stores sum in Data RAM', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-countdown')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 50) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // 5 + 4 + 3 + 2 + 1 = 15
    expect(snap.registers.R1).toBe(15);
    expect(snap.registers.R0).toBe(0);
    expect(snap.memory[0x20]).toBe(15);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Multiplication via repeated addition (exp-mult)', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-mult')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 60) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // 6 * 7 = 42
    expect(snap.registers.R2).toBe(42);
    expect(snap.memory[0x25]).toBe(42);
    expect(snap.isHalted).toBe(true);
  });

  it('executes Find Max program comparing values from Data RAM (exp-find-max)', () => {
    const exp = EXPERIMENTS.find(e => e.id === 'exp-find-max')!;
    expect(exp).toBeDefined();

    const cpu = new CPUEngine();
    cpu.loadProgram(exp.code);

    let steps = 0;
    while (!cpu.isExecutionHalted() && steps++ < 50) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    // Max of 48 and 75 is 75 stored in RAM[0x42]
    expect(snap.registers.ACC).toBe(75);
    expect(snap.memory[0x40]).toBe(48);
    expect(snap.memory[0x41]).toBe(75);
    expect(snap.memory[0x42]).toBe(75);
    expect(snap.isHalted).toBe(true);
  });

  it('supports flexible syntax: unbracketed LOAD/STORE and reversed operands', () => {
    const code = `
      MOV R0, 99
      STORE R0, 0x50     ; Motorola order with unbracketed address
      LOAD R1, 0x50      ; Unbracketed address
      HALT
    `;
    const cpu = new CPUEngine();
    const loadRes = cpu.loadProgram(code);
    expect(loadRes.success).toBe(true);

    while (!cpu.isExecutionHalted()) {
      cpu.step();
    }

    const snap = cpu.getSnapshot();
    expect(snap.memory[0x50]).toBe(99);
    expect(snap.registers.R1).toBe(99);
  });

  it('supports direct interactive Data RAM manipulation', () => {
    const cpu = new CPUEngine();
    cpu.setMemoryValue(0x35, 123);
    expect(cpu.getSnapshot().memory[0x35]).toBe(123);

    cpu.clearMemory();
    expect(cpu.getSnapshot().memory[0x35]).toBe(0);
  });
});
