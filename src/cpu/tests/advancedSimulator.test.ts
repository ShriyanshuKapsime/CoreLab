import { describe, it, expect, beforeEach } from 'vitest';
import { CPUEngine } from '../engine/CPUEngine';
import { InstructionParser } from '../instructions/parser';
import { ADVANCED_SAMPLE_PROGRAMS } from '../../data/advancedSamples';

describe('Advanced Simulator & Assembler Suite', () => {
  let engine: CPUEngine;

  beforeEach(() => {
    engine = new CPUEngine();
  });

  describe('Preset Sample Programs Assembly Validation', () => {
    it('should successfully parse all 8 advanced preset sample programs with 0 syntax errors', () => {
      expect(ADVANCED_SAMPLE_PROGRAMS.length).toBe(8);

      for (const sample of ADVANCED_SAMPLE_PROGRAMS) {
        const parseResult = InstructionParser.parse(sample.code);
        expect(parseResult.errors, `Sample "${sample.title}" produced syntax errors: ${parseResult.errors.join(', ')}`).toHaveLength(0);
        expect(parseResult.instructions.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Sample 1: Basic Arithmetic & Memory Store Verification', () => {
    it('should execute 18 + 24 = 42, store into RAM[50], and load into R2', () => {
      const sample = ADVANCED_SAMPLE_PROGRAMS[0];
      const loadRes = engine.loadProgram(sample.code);
      expect(loadRes.success).toBe(true);

      // Run until HALT
      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 20) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.isHalted).toBe(true);
      expect(snap.registers.R0).toBe(42);
      expect(snap.registers.R1).toBe(24);
      expect(snap.registers.R2).toBe(42);
      expect(snap.memory[50]).toBe(42);
      expect(snap.flags.zero).toBe(false);
      expect(snap.flags.carry).toBe(false);
    });
  });

  describe('Sample 2: Subtraction & Borrow Handling', () => {
    it('should compute 5 - 10 = 251, asserting Carry (borrow) and Negative flags', () => {
      const sample = ADVANCED_SAMPLE_PROGRAMS[1];
      engine.loadProgram(sample.code);

      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 20) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.isHalted).toBe(true);
      expect(snap.registers.R0).toBe(251); // 0xFB
      expect(snap.memory[0x15]).toBe(251);
      expect(snap.flags.carry).toBe(true); // Borrow occurred
      expect(snap.flags.negative).toBe(true); // MSB bit 7 is set
    });
  });

  describe('Sample 3: Bitwise Logic Gates', () => {
    it('should accurately process AND, OR, XOR, and NOT', () => {
      const sample = ADVANCED_SAMPLE_PROGRAMS[2];
      engine.loadProgram(sample.code);

      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 20) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.isHalted).toBe(true);
      expect(snap.registers.R0).toBe(0x5A);
      expect(snap.memory[0x30]).toBe(0x5A);
    });
  });

  describe('Sample 7: Loop Execution with Branching', () => {
    it('should iterate loop 3 times until counter reaches zero', () => {
      const sample = ADVANCED_SAMPLE_PROGRAMS[6];
      engine.loadProgram(sample.code);

      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 50) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.isHalted).toBe(true);
      expect(snap.registers.R0).toBe(15); // Accumulated sum 5 + 4 + 3 + 2 + 1 = 15
      expect(snap.registers.R1).toBe(0);  // Counter reached 0
      expect(snap.memory[0x20]).toBe(15);
      expect(snap.flags.zero).toBe(true);
    });
  });

  describe('Sample 8: 8-Bit Overflow Laboratory', () => {
    it('should assert signed Overflow flag when 120 + 20 wraps past +127', () => {
      const sample = ADVANCED_SAMPLE_PROGRAMS[7];
      engine.loadProgram(sample.code);

      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 20) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.isHalted).toBe(true);
      expect(snap.registers.R0).toBe(140);
      expect(snap.flags.overflow).toBe(true);
      expect(snap.flags.negative).toBe(true);
    });
  });

  describe('Reverse Execution (Step Back)', () => {
    it('should faithfully restore previous register and memory states upon stepBack', () => {
      const code = `
        MOV R0, 10
        MOV R1, 20
        ADD R0, R1
        STORE R0, 0x20
        HALT
      `;
      engine.loadProgram(code);

      // Step 1: MOV R0, 10
      engine.step();
      expect(engine.getSnapshot().registers.R0).toBe(10);
      expect(engine.getSnapshot().registers.PC).toBe(1);

      // Step 2: MOV R1, 20
      engine.step();
      expect(engine.getSnapshot().registers.R1).toBe(20);
      expect(engine.getSnapshot().registers.PC).toBe(2);

      // Step 3: ADD R0, R1
      engine.step();
      expect(engine.getSnapshot().registers.R0).toBe(30);
      expect(engine.getSnapshot().registers.PC).toBe(3);

      // Step Back: undo ADD R0, R1
      const backed = engine.stepBack();
      expect(backed).toBe(true);
      expect(engine.getSnapshot().registers.R0).toBe(10); // Restored to 10!
      expect(engine.getSnapshot().registers.PC).toBe(2);

      // Step Back: undo MOV R1, 20
      engine.stepBack();
      expect(engine.getSnapshot().registers.R1).toBe(0);
      expect(engine.getSnapshot().registers.PC).toBe(1);
    });
  });

  describe('Interactive Pre-Run Modifications', () => {
    it('should allow modifying registers and memory before execution commences', () => {
      const code = `
        ADD R0, R1
        STORE R0, [R2]
        HALT
      `;
      engine.loadProgram(code);

      // Manually inject values into R0, R1, R2, and RAM
      engine.setRegister('R0', 55);
      engine.setRegister('R1', 45);
      engine.setRegister('R2', 0x80);
      engine.setMemoryValue(0x80, 0);

      expect(engine.getSnapshot().registers.R0).toBe(55);
      expect(engine.getSnapshot().registers.R1).toBe(45);
      expect(engine.getSnapshot().registers.R2).toBe(0x80);

      // Run
      let steps = 0;
      while (!engine.isExecutionHalted() && steps < 10) {
        engine.step();
        steps++;
      }

      const snap = engine.getSnapshot();
      expect(snap.registers.R0).toBe(100);
      expect(snap.memory[0x80]).toBe(100);
    });
  });
});
