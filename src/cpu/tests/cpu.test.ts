import { describe, expect, it } from 'vitest';
import { CPUEngine } from '../engine/CPUEngine';
import { InstructionParser } from '../instructions/parser';

describe('8-bit Educational CPU Engine', () => {
  it('parses assembly instructions accurately', () => {
    const code = `
      MOV R0, 10
      ADD R0, 20
      STORE [0x15], R0
      LOAD R1, [0x15]
      HALT
    `;
    const res = InstructionParser.parse(code);
    expect(res.errors).toHaveLength(0);
    expect(res.instructions).toHaveLength(5);
    expect(res.instructions[0].opcode).toBe('MOV');
    expect(res.instructions[1].opcode).toBe('ADD');
    expect(res.instructions[2].opcode).toBe('STORE');
    expect(res.instructions[3].opcode).toBe('LOAD');
    expect(res.instructions[4].opcode).toBe('HALT');
  });

  it('performs basic addition correctly', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 15
      MOV R1, 25
      ADD R0, R1
    `);

    cpu.step(); // MOV R0, 15
    expect(cpu.getSnapshot().registers.R0).toBe(15);

    cpu.step(); // MOV R1, 25
    expect(cpu.getSnapshot().registers.R1).toBe(25);

    cpu.step(); // ADD R0, R1 -> 40
    const snapshot = cpu.getSnapshot();
    expect(snapshot.registers.R0).toBe(40);
    expect(snapshot.registers.R1).toBe(25);
    expect(snapshot.flags.zero).toBe(false);
    expect(snapshot.flags.carry).toBe(false);
    expect(snapshot.flags.negative).toBe(false);
  });

  it('performs subtraction correctly', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 50
      SUB R0, 20
    `);

    cpu.step();
    cpu.step();
    const snap = cpu.getSnapshot();
    expect(snap.registers.R0).toBe(30);
    expect(snap.flags.zero).toBe(false);
    expect(snap.flags.carry).toBe(false);
    expect(snap.flags.negative).toBe(false);
  });

  it('handles 8-bit overflow and sets Carry Flag (255 + 1 = 0 with C=1, Z=1)', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 255
      ADD R0, 1
    `);

    cpu.step();
    expect(cpu.getSnapshot().registers.R0).toBe(255);

    cpu.step();
    const snap = cpu.getSnapshot();
    expect(snap.registers.R0).toBe(0);
    expect(snap.flags.carry).toBe(true);
    expect(snap.flags.zero).toBe(true);
  });

  it('sets Zero Flag correctly when result is zero', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 10
      SUB R0, 10
    `);

    cpu.step();
    cpu.step();
    const snap = cpu.getSnapshot();
    expect(snap.registers.R0).toBe(0);
    expect(snap.flags.zero).toBe(true);
  });

  it('sets Negative Flag correctly when bit 7 is set (MSB = 1)', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 0
      SUB R0, 1
    `);

    cpu.step();
    cpu.step();
    const snap = cpu.getSnapshot();
    // 0 - 1 in 8-bit = 255 (0xFF, bit 7 is 1)
    expect(snap.registers.R0).toBe(255);
    expect(snap.flags.negative).toBe(true);
    expect(snap.flags.carry).toBe(true); // borrow
  });

  it('handles logical operations (AND, OR, XOR, NOT)', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 0x0F
      AND R0, 0x17
      MOV R1, 0xF0
      OR R1, 0x0F
      MOV R2, 0xAA
      XOR R2, 0xAA
      MOV R3, 0x00
      NOT R3
    `);

    // AND 0x0F & 0x17 = 0x07 (7)
    cpu.step();
    cpu.step();
    expect(cpu.getSnapshot().registers.R0).toBe(0x07);

    // OR 0xF0 | 0x0F = 0xFF (255)
    cpu.step();
    cpu.step();
    expect(cpu.getSnapshot().registers.R1).toBe(0xff);

    // XOR 0xAA ^ 0xAA = 0x00 (0, Z=1)
    cpu.step();
    cpu.step();
    expect(cpu.getSnapshot().registers.R2).toBe(0x00);
    expect(cpu.getSnapshot().flags.zero).toBe(true);

    // NOT 0x00 = 0xFF (255)
    cpu.step();
    cpu.step();
    expect(cpu.getSnapshot().registers.R3).toBe(0xff);
  });

  it('performs RAM writes (STORE) and reads (LOAD)', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 0x42
      STORE [0x20], R0
      MOV R0, 0
      LOAD R1, [0x20]
    `);

    cpu.step(); // MOV R0, 0x42
    cpu.step(); // STORE [0x20], R0
    expect(cpu.getSnapshot().memory[0x20]).toBe(0x42);

    cpu.step(); // MOV R0, 0
    expect(cpu.getSnapshot().registers.R0).toBe(0);

    cpu.step(); // LOAD R1, [0x20]
    expect(cpu.getSnapshot().registers.R1).toBe(0x42);
  });

  it('executes conditional jumps correctly (JZ and JNZ)', () => {
    const cpu = new CPUEngine();
    // Count down from 3 to 0 using JNZ
    const code = `
      MOV R0, 3
      loop:
      DEC R0
      JNZ loop
      HALT
    `;
    cpu.loadProgram(code);

    let maxCycles = 50;
    while (!cpu.isExecutionHalted() && maxCycles-- > 0) {
      cpu.step();
    }

    expect(cpu.getSnapshot().registers.R0).toBe(0);
    expect(cpu.getSnapshot().flags.zero).toBe(true);
    expect(cpu.isExecutionHalted()).toBe(true);
  });

  it('stops execution on HALT', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 5
      HALT
      MOV R0, 99
    `);

    cpu.step(); // MOV R0, 5
    expect(cpu.getSnapshot().registers.R0).toBe(5);

    cpu.step(); // HALT
    expect(cpu.isExecutionHalted()).toBe(true);

    const stepAfterHalt = cpu.step();
    expect(stepAfterHalt).toBeNull();
    expect(cpu.getSnapshot().registers.R0).toBe(5); // Not updated to 99
  });

  it('resets CPU to initial loaded program state', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 100
      STORE [0x10], R0
    `);

    cpu.step();
    cpu.step();
    expect(cpu.getSnapshot().registers.R0).toBe(100);
    expect(cpu.getSnapshot().memory[0x10]).toBe(100);

    cpu.reset();
    const snap = cpu.getSnapshot();
    expect(snap.registers.PC).toBe(0);
    expect(snap.registers.R0).toBe(0);
    expect(snap.memory[0x10]).toBe(0);
    expect(snap.isHalted).toBe(false);
  });

  it('supports previous-step state restoration (stepBack)', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 10
      MOV R1, 20
      ADD R0, R1
    `);

    cpu.step(); // R0 = 10
    cpu.step(); // R1 = 20
    cpu.step(); // R0 = 30
    expect(cpu.getSnapshot().registers.R0).toBe(30);

    const steppedBack1 = cpu.stepBack();
    expect(steppedBack1).toBe(true);
    expect(cpu.getSnapshot().registers.R0).toBe(10);
    expect(cpu.getSnapshot().registers.R1).toBe(20);
    expect(cpu.getSnapshot().registers.PC).toBe(2);

    const steppedBack2 = cpu.stepBack();
    expect(steppedBack2).toBe(true);
    expect(cpu.getSnapshot().registers.R0).toBe(10);
    expect(cpu.getSnapshot().registers.R1).toBe(0);
    expect(cpu.getSnapshot().registers.PC).toBe(1);

    const steppedBack3 = cpu.stepBack();
    expect(steppedBack3).toBe(true);
    expect(cpu.getSnapshot().registers.R0).toBe(0);
    expect(cpu.getSnapshot().registers.PC).toBe(0);

    const steppedBack4 = cpu.stepBack();
    expect(steppedBack4).toBe(false); // At initial state, nothing left in history
  });

  it('generates rich dynamic educational explanations', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 10
      MOV R1, 20
      ADD R0, R1
    `);

    cpu.step();
    cpu.step();
    const addResult = cpu.step();

    expect(addResult).not.toBeNull();
    expect(addResult!.explanation.before).toContain('The CPU is preparing to add operand R1 (20) to R0 (current value 10).');
    expect(addResult!.explanation.during).toContain('The ALU computes addition: 10 + 20 = 30.');
    expect(addResult!.explanation.after).toContain('The 8-bit result 30 is written into register R0.');
  });

  it('steps through individual micro-steps (FETCH -> DECODE -> EXECUTE -> WRITE_BACK) accurately', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`MOV R0, 42`);

    // Step 1: FETCH
    const fetchStep = cpu.stepMicro();
    expect(fetchStep).not.toBeNull();
    expect(fetchStep!.stage).toBe('FETCH');
    expect(fetchStep!.activeComponents).toContain('PC');
    expect(fetchStep!.activeComponents).toContain('INSTRUCTION_MEMORY');
    expect(fetchStep!.activeComponents).toContain('IR');
    expect(fetchStep!.activeComponents).not.toContain('MAR');
    expect(fetchStep!.activeComponents).not.toContain('RAM');
    expect(cpu.getSnapshot().stage).toBe('FETCH');

    // Step 2: DECODE
    const decodeStep = cpu.stepMicro();
    expect(decodeStep).not.toBeNull();
    expect(decodeStep!.stage).toBe('DECODE');
    expect(decodeStep!.activeComponents).toContain('CONTROL_UNIT');
    expect(cpu.getSnapshot().stage).toBe('DECODE');

    // Step 3: EXECUTE
    const execStep = cpu.stepMicro();
    expect(execStep).not.toBeNull();
    expect(execStep!.stage).toBe('EXECUTE');
    expect(cpu.getSnapshot().stage).toBe('EXECUTE');

    // Step 4: WRITE_BACK
    const wbStep = cpu.stepMicro();
    expect(wbStep).not.toBeNull();
    expect(wbStep!.stage).toBe('WRITE_BACK');

    // Instruction completes on write-back
    expect(cpu.getSnapshot().registers.R0).toBe(42);
    expect(cpu.getSnapshot().registers.PC).toBe(1);
  });

  it('detects signed two\'s complement overflow correctly', () => {
    const cpu = new CPUEngine();
    // 127 + 1 = 128 (-128 in signed 2's complement, overflow occurred!)
    cpu.loadProgram(`
      MOV R0, 127
      ADD R0, 1
    `);
    cpu.step();
    cpu.step();

    const snap = cpu.getSnapshot();
    expect(snap.registers.R0).toBe(128);
    expect(snap.flags.overflow).toBe(true);
    expect(snap.flags.negative).toBe(true);
    expect(snap.flags.carry).toBe(false); // 128 < 256, so unsigned carry is 0
  });
});
