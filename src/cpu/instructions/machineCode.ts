import type { Instruction, Opcode, Operand } from '../types/instruction.types';

export interface MachineCodeRepresentation {
  address: number;
  addressHex: string;
  opcode: Opcode;
  opcodeByte: number;
  opcodeHex: string;
  opcodeBin: string;
  bytes: number[];
  hexString: string;
  binaryString: string;
  mnemonic: string;
  addressingMode: string;
  description: string;
}

export const OPCODE_BYTES: Record<Opcode, number> = {
  MOV: 0x01,
  LOAD: 0x02,
  STORE: 0x03,
  ADD: 0x04,
  SUB: 0x05,
  INC: 0x06,
  DEC: 0x07,
  AND: 0x08,
  OR: 0x09,
  XOR: 0x0A,
  NOT: 0x0B,
  JMP: 0x0C,
  JZ: 0x0D,
  JNZ: 0x0E,
  HALT: 0xFF,
};

export const REGISTER_CODES: Record<string, number> = {
  R0: 0x00,
  R1: 0x01,
  R2: 0x02,
  R3: 0x03,
  ACC: 0x04,
  MAR: 0x05,
  MDR: 0x06,
  PC: 0x07,
  IR: 0x08,
};

function formatByteHex(byte: number): string {
  return (byte & 0xff).toString(16).padStart(2, '0').toUpperCase();
}

function formatByteBin(byte: number): string {
  return (byte & 0xff).toString(2).padStart(8, '0');
}

export function encodeInstruction(inst: Instruction): MachineCodeRepresentation {
  const opcodeByte = OPCODE_BYTES[inst.opcode] ?? 0x00;
  const bytes: number[] = [opcodeByte];
  let addressingMode = 'Implied';

  const op0: Operand | undefined = inst.operands[0];
  const op1: Operand | undefined = inst.operands[1];

  switch (inst.opcode) {
    case 'HALT':
      addressingMode = 'Implied';
      break;

    case 'INC':
    case 'DEC':
    case 'NOT':
      addressingMode = 'Register';
      if (op0 && op0.type === 'REGISTER') {
        const regCode = REGISTER_CODES[String(op0.value).toUpperCase()] ?? 0x00;
        bytes.push(regCode);
      }
      break;

    case 'JMP':
    case 'JZ':
    case 'JNZ':
      addressingMode = 'Direct Memory / Label';
      if (op0) {
        const targetAddr = typeof op0.value === 'number' ? op0.value : 0x00;
        bytes.push(targetAddr & 0xff);
      }
      break;

    case 'LOAD':
      if (op1?.type === 'MEMORY_INDIRECT') {
        addressingMode = 'Register Indirect [Reg]';
        const destCode = REGISTER_CODES[String(op0?.value).toUpperCase()] ?? 0x00;
        const ptrCode = REGISTER_CODES[String(op1.value).toUpperCase()] ?? 0x00;
        bytes.push(destCode, ptrCode);
      } else {
        addressingMode = 'Direct Memory [Addr]';
        const destCode = REGISTER_CODES[String(op0?.value).toUpperCase()] ?? 0x00;
        const addr = typeof op1?.value === 'number' ? op1.value : 0x00;
        bytes.push(destCode, addr & 0xff);
      }
      break;

    case 'STORE':
      if (op0?.type === 'MEMORY_INDIRECT') {
        addressingMode = 'Register Indirect [Reg]';
        const ptrCode = REGISTER_CODES[String(op0.value).toUpperCase()] ?? 0x00;
        const srcCode = op1?.type === 'REGISTER'
          ? (REGISTER_CODES[String(op1.value).toUpperCase()] ?? 0x00)
          : (typeof op1?.value === 'number' ? op1.value & 0xff : 0x00);
        bytes.push(ptrCode, srcCode);
      } else {
        addressingMode = 'Direct Memory [Addr]';
        const addr = typeof op0?.value === 'number' ? op0.value : 0x00;
        const srcCode = op1?.type === 'REGISTER'
          ? (REGISTER_CODES[String(op1.value).toUpperCase()] ?? 0x00)
          : (typeof op1?.value === 'number' ? op1.value & 0xff : 0x00);
        bytes.push(addr & 0xff, srcCode);
      }
      break;

    case 'MOV':
    case 'ADD':
    case 'SUB':
    case 'AND':
    case 'OR':
    case 'XOR':
      if (op1?.type === 'REGISTER') {
        addressingMode = 'Register-to-Register';
        const destCode = REGISTER_CODES[String(op0?.value).toUpperCase()] ?? 0x00;
        const srcCode = REGISTER_CODES[String(op1.value).toUpperCase()] ?? 0x00;
        bytes.push(destCode, srcCode);
      } else {
        addressingMode = 'Immediate (Constant)';
        const destCode = REGISTER_CODES[String(op0?.value).toUpperCase()] ?? 0x00;
        const imm = typeof op1?.value === 'number' ? op1.value : 0x00;
        bytes.push(destCode, imm & 0xff);
      }
      break;
  }

  const hexString = bytes.map(formatByteHex).join(' ');
  const binaryString = bytes.map(formatByteBin).join(' ');

  return {
    address: inst.address,
    addressHex: `0x${inst.address.toString(16).padStart(2, '0').toUpperCase()}`,
    opcode: inst.opcode,
    opcodeByte,
    opcodeHex: `0x${formatByteHex(opcodeByte)}`,
    opcodeBin: formatByteBin(opcodeByte),
    bytes,
    hexString,
    binaryString,
    mnemonic: inst.raw,
    addressingMode,
    description: inst.comment || `Opcode ${inst.opcode} (${addressingMode})`,
  };
}

export function generateProgramMachineCode(instructions: Instruction[]): MachineCodeRepresentation[] {
  return instructions.map(encodeInstruction);
}
