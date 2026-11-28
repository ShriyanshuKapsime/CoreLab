import type { ComponentId } from './cpu.types';

export type Opcode = 
  | 'MOV'
  | 'LOAD'
  | 'STORE'
  | 'ADD'
  | 'SUB'
  | 'INC'
  | 'DEC'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'NOT'
  | 'JMP'
  | 'JZ'
  | 'JNZ'
  | 'HALT';

export type OperandType = 
  | 'REGISTER'
  | 'IMMEDIATE'
  | 'MEMORY_DIRECT'
  | 'MEMORY_INDIRECT'
  | 'LABEL';

export interface Operand {
  type: OperandType;
  value: number | string;
  raw: string;
}

export interface Instruction {
  address: number;
  opcode: Opcode;
  operands: Operand[];
  raw: string;
  comment?: string;
  label?: string;
  lineNumber?: number;
}

export interface InstructionDefinition {
  opcode: Opcode;
  category: 'DATA_TRANSFER' | 'ARITHMETIC' | 'LOGICAL' | 'CONTROL_FLOW';
  description: string;
  syntax: string;
  example: string;
  effect: string;
  requiredComponents: ComponentId[];
}
