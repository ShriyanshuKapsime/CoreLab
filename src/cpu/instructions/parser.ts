import type { Instruction, Opcode, Operand } from '../types/instruction.types';

const VALID_REGISTERS = new Set(['PC', 'IR', 'ACC', 'R0', 'R1', 'R2', 'R3', 'MAR', 'MDR']);
const VALID_OPCODES = new Set<Opcode>([
  'MOV', 'LOAD', 'STORE', 'ADD', 'SUB', 'INC', 'DEC',
  'AND', 'OR', 'XOR', 'NOT', 'JMP', 'JZ', 'JNZ', 'HALT'
]);

export interface ParseResult {
  instructions: Instruction[];
  errors: string[];
  labels: Record<string, number>;
}

export class InstructionParser {
  public static parse(source: string): ParseResult {
    const rawLines = source.split('\n');
    const errors: string[] = [];
    const labels: Record<string, number> = {};

    interface IntermediateLine {
      address: number;
      label?: string;
      opcodeStr: string;
      operandStrs: string[];
      raw: string;
      comment?: string;
      lineNumber: number;
    }

    const intermediate: IntermediateLine[] = [];
    let addressCounter = 0;

    // Pass 1: Extract labels and instructions
    for (let i = 0; i < rawLines.length; i++) {
      const lineNum = i + 1;
      let line = rawLines[i].trim();

      let comment: string | undefined;
      const commentIndex = line.search(/;|(\/\/)/);
      if (commentIndex !== -1) {
        comment = line.substring(commentIndex).replace(/^([;/]+)\s*/, '');
        line = line.substring(0, commentIndex).trim();
      }

      if (!line) {
        continue;
      }

      let label: string | undefined;
      const labelMatch = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*):/);
      if (labelMatch) {
        label = labelMatch[1];
        line = line.substring(labelMatch[0].length).trim();
      }

      if (label) {
        if (labels[label] !== undefined) {
          errors.push(`Line ${lineNum}: Duplicate label '${label}'`);
        } else {
          labels[label] = addressCounter;
        }
      }

      if (!line) {
        continue;
      }

      const spaceIdx = line.search(/\s/);
      let opcodeStr = '';
      let operandsPart = '';

      if (spaceIdx === -1) {
        opcodeStr = line.toUpperCase();
      } else {
        opcodeStr = line.substring(0, spaceIdx).toUpperCase();
        operandsPart = line.substring(spaceIdx).trim();
      }

      const operandStrs = operandsPart
        ? operandsPart.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      intermediate.push({
        address: addressCounter,
        label,
        opcodeStr,
        operandStrs,
        raw: rawLines[i].trim(),
        comment,
        lineNumber: lineNum,
      });

      addressCounter++;
    }

    // Pass 2: Parse operands and validate
    const instructions: Instruction[] = [];

    for (const item of intermediate) {
      if (!VALID_OPCODES.has(item.opcodeStr as Opcode)) {
        errors.push(`Line ${item.lineNumber}: Unknown opcode '${item.opcodeStr}'`);
        continue;
      }

      const opcode = item.opcodeStr as Opcode;
      let operands: Operand[] = [];
      let valid = true;

      for (const opStr of item.operandStrs) {
        const parsedOperand = this.parseOperand(opStr, labels);
        if (!parsedOperand) {
          errors.push(`Line ${item.lineNumber}: Invalid operand '${opStr}' for instruction ${opcode}`);
          valid = false;
        } else {
          operands.push(parsedOperand);
        }
      }

      if (valid) {
        // Normalize operands for flexible syntax (e.g. LOAD / STORE)
        operands = this.normalizeOperands(opcode, operands);
      }

      const validationError = this.validateInstructionOperands(opcode, operands, item.lineNumber);
      if (validationError) {
        errors.push(validationError);
        valid = false;
      }

      if (valid) {
        instructions.push({
          address: item.address,
          opcode,
          operands,
          raw: item.raw,
          comment: item.comment,
          label: item.label,
          lineNumber: item.lineNumber,
        });
      }
    }

    return {
      instructions,
      errors,
      labels,
    };
  }

  private static parseOperand(opStr: string, labels: Record<string, number>): Operand | null {
    const trimmed = opStr.trim();

    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      const inside = trimmed.slice(1, -1).trim();
      const upperInside = inside.toUpperCase();

      if (VALID_REGISTERS.has(upperInside)) {
        return {
          type: 'MEMORY_INDIRECT',
          value: upperInside,
          raw: trimmed,
        };
      }

      const num = this.parseNumber(inside);
      if (num !== null) {
        return {
          type: 'MEMORY_DIRECT',
          value: num & 0xff,
          raw: trimmed,
        };
      }

      return null;
    }

    const upper = trimmed.toUpperCase();
    if (VALID_REGISTERS.has(upper)) {
      return {
        type: 'REGISTER',
        value: upper,
        raw: trimmed,
      };
    }

    const num = this.parseNumber(trimmed);
    if (num !== null) {
      return {
        type: 'IMMEDIATE',
        value: num & 0xff,
        raw: trimmed,
      };
    }

    if (labels[trimmed] !== undefined) {
      return {
        type: 'LABEL',
        value: labels[trimmed],
        raw: trimmed,
      };
    }

    if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmed)) {
      return {
        type: 'LABEL',
        value: trimmed,
        raw: trimmed,
      };
    }

    return null;
  }

  private static parseNumber(str: string): number | null {
    let parsed: number;
    if (str.startsWith('0x') || str.startsWith('0X')) {
      parsed = parseInt(str, 16);
    } else if (str.startsWith('0b') || str.startsWith('0B')) {
      parsed = parseInt(str.substring(2), 2);
    } else if (/^-?\d+$/.test(str)) {
      parsed = parseInt(str, 10);
    } else {
      return null;
    }

    return isNaN(parsed) ? null : parsed;
  }

  /**
   * Intelligently normalizes operands for LOAD and STORE so that both
   * Intel-style [addr], reg and Motorola-style reg, [addr] or unbracketed addr are accepted.
   */
  private static normalizeOperands(opcode: Opcode, operands: Operand[]): Operand[] {
    if (operands.length !== 2) {
      return operands;
    }

    if (opcode === 'LOAD') {
      const [op0, op1] = operands;

      // Handle reversed order: LOAD [0x10], R0 -> LOAD R0, [0x10]
      if ((op0.type === 'MEMORY_DIRECT' || op0.type === 'MEMORY_INDIRECT') && op1.type === 'REGISTER') {
        return [op1, op0];
      }

      // Handle unbracketed memory address: LOAD R0, 50 or LOAD R0, 0x20
      if (op0.type === 'REGISTER' && op1.type === 'IMMEDIATE') {
        return [
          op0,
          {
            type: 'MEMORY_DIRECT',
            value: op1.value,
            raw: `[0x${(op1.value as number).toString(16).padStart(2, '0').toUpperCase()}]`,
          },
        ];
      }

      return operands;
    }

    if (opcode === 'STORE') {
      const [op0, op1] = operands;

      // Case 1: STORE R0, [0x20] or STORE R0, [R1] (Motorola order: STORE reg, dest_addr)
      if (op0.type === 'REGISTER' && (op1.type === 'MEMORY_DIRECT' || op1.type === 'MEMORY_INDIRECT')) {
        return [op1, op0];
      }

      // Case 2: STORE R0, 50 (reg, immediate address)
      if (op0.type === 'REGISTER' && op1.type === 'IMMEDIATE') {
        return [
          {
            type: 'MEMORY_DIRECT',
            value: op1.value,
            raw: `[0x${(op1.value as number).toString(16).padStart(2, '0').toUpperCase()}]`,
          },
          op0,
        ];
      }

      // Case 3: STORE 50, R0 (unbracketed immediate address, reg)
      if (op0.type === 'IMMEDIATE' && op1.type === 'REGISTER') {
        return [
          {
            type: 'MEMORY_DIRECT',
            value: op0.value,
            raw: `[0x${(op0.value as number).toString(16).padStart(2, '0').toUpperCase()}]`,
          },
          op1,
        ];
      }

      // Case 4: STORE 100, [0x40] (immediate value, memory address)
      if (op0.type === 'IMMEDIATE' && (op1.type === 'MEMORY_DIRECT' || op1.type === 'MEMORY_INDIRECT')) {
        return [op1, op0];
      }

      return operands;
    }

    return operands;
  }

  private static validateInstructionOperands(
    opcode: Opcode,
    operands: Operand[],
    line: number
  ): string | null {
    switch (opcode) {
      case 'HALT':
        if (operands.length !== 0) return `Line ${line}: HALT takes no operands`;
        break;

      case 'INC':
      case 'DEC':
      case 'NOT':
        if (operands.length !== 1 || operands[0].type !== 'REGISTER') {
          return `Line ${line}: ${opcode} expects a destination register (e.g. ${opcode} R0)`;
        }
        break;

      case 'JMP':
      case 'JZ':
      case 'JNZ':
        if (operands.length !== 1) {
          return `Line ${line}: ${opcode} expects 1 target operand (address or label)`;
        }
        break;

      case 'MOV':
      case 'ADD':
      case 'SUB':
      case 'AND':
      case 'OR':
      case 'XOR':
        if (operands.length !== 2) {
          return `Line ${line}: ${opcode} expects 2 operands (e.g. ${opcode} R0, R1 or ${opcode} R0, 42)`;
        }
        if (operands[0].type !== 'REGISTER') {
          return `Line ${line}: First operand of ${opcode} must be a destination register`;
        }
        break;

      case 'LOAD':
        if (operands.length !== 2) {
          return `Line ${line}: LOAD expects 2 operands (e.g. LOAD R0, [0x10] or LOAD R0, 50)`;
        }
        if (operands[0].type !== 'REGISTER') {
          return `Line ${line}: First operand of LOAD must be a register`;
        }
        if (operands[1].type !== 'MEMORY_DIRECT' && operands[1].type !== 'MEMORY_INDIRECT') {
          return `Line ${line}: Second operand of LOAD must be a memory reference [address] or [reg]`;
        }
        break;

      case 'STORE':
        if (operands.length !== 2) {
          return `Line ${line}: STORE expects 2 operands (e.g. STORE [0x10], R0 or STORE R0, [0x10])`;
        }
        if (operands[0].type !== 'MEMORY_DIRECT' && operands[0].type !== 'MEMORY_INDIRECT') {
          return `Line ${line}: First operand of STORE must be a memory reference [address] or [reg]`;
        }
        if (operands[1].type !== 'REGISTER' && operands[1].type !== 'IMMEDIATE') {
          return `Line ${line}: Source operand of STORE must be a register or immediate value`;
        }
        break;
    }
    return null;
  }
}
