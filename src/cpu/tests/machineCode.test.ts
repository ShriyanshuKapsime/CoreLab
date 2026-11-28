import { describe, it, expect } from 'vitest';
import { encodeInstruction, generateProgramMachineCode, OPCODE_BYTES } from '../instructions/machineCode';
import { InstructionParser } from '../instructions/parser';

describe('Machine Code Generator', () => {
  it('correctly assigns standard 8-bit opcodes', () => {
    expect(OPCODE_BYTES.MOV).toBe(0x01);
    expect(OPCODE_BYTES.LOAD).toBe(0x02);
    expect(OPCODE_BYTES.STORE).toBe(0x03);
    expect(OPCODE_BYTES.ADD).toBe(0x04);
    expect(OPCODE_BYTES.SUB).toBe(0x05);
    expect(OPCODE_BYTES.HALT).toBe(0xFF);
  });

  it('encodes immediate MOV instructions into hex and binary strings', () => {
    const code = 'MOV R0, 42';
    const parsed = InstructionParser.parse(code);
    expect(parsed.errors).toHaveLength(0);
    const mc = encodeInstruction(parsed.instructions[0]);

    expect(mc.address).toBe(0);
    expect(mc.addressHex).toBe('0x00');
    expect(mc.opcode).toBe('MOV');
    expect(mc.opcodeByte).toBe(0x01);
    expect(mc.opcodeHex).toBe('0x01');
    expect(mc.opcodeBin).toBe('00000001');
    expect(mc.bytes).toEqual([0x01, 0x00, 42]); // MOV, R0, 42
    expect(mc.hexString).toBe('01 00 2A');
    expect(mc.addressingMode).toBe('Immediate (Constant)');
  });

  it('encodes register-to-register arithmetic and jump instructions', () => {
    const code = `
      MOV R0, 10
      MOV R1, 20
      ADD R0, R1
      JZ 0x05
      HALT
    `;
    const parsed = InstructionParser.parse(code);
    expect(parsed.errors).toHaveLength(0);
    const rep = generateProgramMachineCode(parsed.instructions);

    expect(rep).toHaveLength(5);
    // ADD R0, R1
    expect(rep[2].opcode).toBe('ADD');
    expect(rep[2].bytes).toEqual([0x04, 0x00, 0x01]);
    expect(rep[2].hexString).toBe('04 00 01');
    expect(rep[2].addressingMode).toBe('Register-to-Register');

    // JZ
    expect(rep[3].opcode).toBe('JZ');
    expect(rep[3].bytes).toEqual([0x0D, 0x05]);
    expect(rep[3].hexString).toBe('0D 05');

    // HALT
    expect(rep[4].opcode).toBe('HALT');
    expect(rep[4].bytes).toEqual([0xFF]);
    expect(rep[4].hexString).toBe('FF');
    expect(rep[4].addressingMode).toBe('Implied');
  });

  it('encodes direct and register-indirect memory operations', () => {
    const code = `
      STORE [50], R0
      LOAD R1, [50]
      STORE [R2], R0
      LOAD R3, [R2]
    `;
    const parsed = InstructionParser.parse(code);
    expect(parsed.errors).toHaveLength(0);
    const rep = generateProgramMachineCode(parsed.instructions);

    // STORE [50], R0 -> [0x03, 50, R0=0x00]
    expect(rep[0].opcode).toBe('STORE');
    expect(rep[0].bytes).toEqual([0x03, 50, 0x00]);
    expect(rep[0].addressingMode).toBe('Direct Memory [Addr]');

    // LOAD R1, [50] -> [0x02, R1=0x01, 50]
    expect(rep[1].opcode).toBe('LOAD');
    expect(rep[1].bytes).toEqual([0x02, 0x01, 50]);

    // STORE [R2], R0 -> [0x03, R2=0x02, R0=0x00]
    expect(rep[2].opcode).toBe('STORE');
    expect(rep[2].bytes).toEqual([0x03, 0x02, 0x00]);
    expect(rep[2].addressingMode).toBe('Register Indirect [Reg]');

    // LOAD R3, [R2] -> [0x02, R3=0x03, R2=0x02]
    expect(rep[3].opcode).toBe('LOAD');
    expect(rep[3].bytes).toEqual([0x02, 0x03, 0x02]);
    expect(rep[3].addressingMode).toBe('Register Indirect [Reg]');
  });
});
