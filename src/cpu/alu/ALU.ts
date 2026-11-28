import type { CPUFlags } from '../types/cpu.types';

export type ALUOperation = 
  | 'ADD'
  | 'SUB'
  | 'INC'
  | 'DEC'
  | 'AND'
  | 'OR'
  | 'XOR'
  | 'NOT'
  | 'PASS';

export interface ALUResult {
  value: number;
  flags: CPUFlags;
  hasCarryChanged: boolean;
}

export class ALU {
  /**
   * Execute an 8-bit ALU operation with deterministic flag calculation.
   * Values are masked to 8-bit [0, 255].
   */
  public execute(
    op: ALUOperation,
    operandA: number,
    operandB: number = 0,
    currentFlags: CPUFlags = { zero: false, carry: false, negative: false, overflow: false }
  ): ALUResult {
    const a = (operandA >>> 0) & 0xff;
    const b = (operandB >>> 0) & 0xff;

    let rawResult = 0;
    let carry = currentFlags.carry;
    let hasCarryChanged = false;
    let overflow = currentFlags.overflow ?? false;

    switch (op) {
      case 'ADD': {
        const sum = a + b;
        rawResult = sum & 0xff;
        carry = sum > 255;
        hasCarryChanged = true;
        // Two's complement overflow: both inputs same sign, output opposite sign
        overflow = !((a ^ b) & 0x80) && Boolean((a ^ rawResult) & 0x80);
        break;
      }

      case 'SUB': {
        const diff = a - b;
        rawResult = diff & 0xff;
        carry = a < b; // Borrow flag
        hasCarryChanged = true;
        // Two's complement overflow: inputs different signs, output differs from a
        overflow = Boolean((a ^ b) & 0x80) && Boolean((a ^ rawResult) & 0x80);
        break;
      }

      case 'INC': {
        const inc = a + 1;
        rawResult = inc & 0xff;
        carry = inc > 255;
        hasCarryChanged = true;
        overflow = a === 0x7f; // 127 + 1 = 128 (-128)
        break;
      }

      case 'DEC': {
        const dec = a - 1;
        rawResult = dec & 0xff;
        carry = a === 0; // Borrow when wrapping below 0
        hasCarryChanged = true;
        overflow = a === 0x80; // -128 - 1 = +127
        break;
      }

      case 'AND': {
        rawResult = (a & b) & 0xff;
        carry = false;
        hasCarryChanged = true;
        overflow = false;
        break;
      }

      case 'OR': {
        rawResult = (a | b) & 0xff;
        carry = false;
        hasCarryChanged = true;
        overflow = false;
        break;
      }

      case 'XOR': {
        rawResult = (a ^ b) & 0xff;
        carry = false;
        hasCarryChanged = true;
        overflow = false;
        break;
      }

      case 'NOT': {
        rawResult = (~a) & 0xff;
        carry = false;
        hasCarryChanged = true;
        overflow = false;
        break;
      }

      case 'PASS': {
        rawResult = a;
        // Flags unaffected for PASS
        return {
          value: rawResult,
          flags: { ...currentFlags },
          hasCarryChanged: false,
        };
      }

      default:
        throw new Error(`Unsupported ALU operation: ${op}`);
    }

    const value = rawResult & 0xff;
    const zero = value === 0;
    const negative = (value & 0x80) !== 0; // Bit 7 set indicates negative in two's complement

    return {
      value,
      flags: {
        zero,
        carry,
        negative,
        overflow,
      },
      hasCarryChanged,
    };
  }
}
