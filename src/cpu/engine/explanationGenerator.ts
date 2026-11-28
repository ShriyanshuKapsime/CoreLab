import type { CPUStateSnapshot } from '../types/cpu.types';
import type { EducationalExplanation } from '../types/event.types';
import type { Instruction } from '../types/instruction.types';

export class ExplanationGenerator {
  public static generate(
    instruction: Instruction,
    beforeState: CPUStateSnapshot,
    afterState: CPUStateSnapshot
  ): EducationalExplanation {
    const { opcode, operands, raw } = instruction;

    switch (opcode) {
      case 'MOV': {
        const dest = operands[0].raw;
        const src = operands[1].raw;
        const isRegSrc = operands[1].type === 'REGISTER';
        const srcVal = isRegSrc
          ? beforeState.registers[operands[1].value as keyof typeof beforeState.registers]
          : (operands[1].value as number);
        const finalVal = afterState.registers[dest as keyof typeof afterState.registers];
        const oldVal = beforeState.registers[dest as keyof typeof beforeState.registers];

        return {
          before: `Next: '${raw}'. The CPU is preparing to copy the value (${srcVal}) from ${src} into register ${dest}. Participating components: Control Unit, Internal Bus, and register ${dest}${isRegSrc ? ` (plus source ${src})` : ''}. Data RAM, MAR, MDR, and ALU will remain idle.`,
          during: `Stage: EXECUTE -> WRITE-BACK. The Control Unit asserts ${dest}_LATCH enable. Value ${srcVal} (0x${srcVal.toString(16).padStart(2, '0').toUpperCase()}) flows across the 8-bit internal data bus into ${dest}. Control signals: REG_WRITE, INTERNAL_BUS_ENABLE.`,
          after: `Result: Register ${dest} changed from ${oldVal} to ${finalVal} (0x${finalVal.toString(16).padStart(2, '0').toUpperCase()}). ${isRegSrc ? `Source register ${src} remains intact at ${srcVal}. ` : ''}Status Flags (Z, C, N) are unaffected by MOV. Data RAM remains untouched.`,
        };
      }

      case 'LOAD': {
        const dest = operands[0].raw;
        let memAddr: number;
        if (operands[1].type === 'MEMORY_INDIRECT') {
          const regName = operands[1].value as keyof typeof beforeState.registers;
          memAddr = beforeState.registers[regName];
        } else {
          memAddr = operands[1].value as number;
        }
        const loadedVal = afterState.registers[dest as keyof typeof afterState.registers];
        const oldDestVal = beforeState.registers[dest as keyof typeof beforeState.registers];

        return {
          before: `Next: '${raw}'. The CPU is preparing to read RAM memory address 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()} into register ${dest}. Participating components: Control Unit, MAR, Data RAM, MDR, and ${dest}. ALU remains idle.`,
          during: `Stage: EXECUTE -> MEMORY ACCESS -> WRITE-BACK. MAR receives address 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()} on Address Bus. Control Unit asserts MEM_READ. RAM outputs byte ${loadedVal} onto Data Bus into MDR. MDR writes ${loadedVal} into ${dest}.`,
          after: `Result: Register ${dest} updated from ${oldDestVal} to ${loadedVal} (0x${loadedVal.toString(16).padStart(2, '0').toUpperCase()}) from RAM[0x${memAddr.toString(16).padStart(2, '0').toUpperCase()}]. Flags (Z, C, N) remain unchanged. RAM contents were not modified.`,
        };
      }

      case 'STORE': {
        const isRegSrc = operands[1].type === 'REGISTER';
        const src = operands[1].raw;
        let memAddr: number;
        if (operands[0].type === 'MEMORY_INDIRECT') {
          const regName = operands[0].value as keyof typeof beforeState.registers;
          memAddr = beforeState.registers[regName];
        } else {
          memAddr = operands[0].value as number;
        }
        memAddr = memAddr & 0xff;
        const srcVal = isRegSrc
          ? beforeState.registers[src as keyof typeof beforeState.registers]
          : (operands[1].value as number);
        const oldMemVal = beforeState.memory[memAddr] !== undefined ? beforeState.memory[memAddr] : 0;

        return {
          before: `Next: '${raw}'. The CPU is preparing to write ${isRegSrc ? `the value of register ${src}` : 'value'} (${srcVal}) into RAM memory address 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()}. Participating components: MAR, MDR, Data RAM, and source ${src}. ALU remains idle.`,
          during: `Stage: EXECUTE -> MEMORY ACCESS. MAR holds 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()}; ${src} transfers ${srcVal} into MDR. Control Unit asserts MEM_WRITE. Byte ${srcVal} is committed into Data RAM cell 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()}.`,
          after: `Result: Data RAM address 0x${memAddr.toString(16).padStart(2, '0').toUpperCase()} updated from ${oldMemVal} to ${srcVal} (0x${srcVal.toString(16).padStart(2, '0').toUpperCase()}). ${isRegSrc ? `Source register ${src} retained its value (${srcVal}). ` : ''}Status flags are unaffected.`,
        };
      }

      case 'ADD': {
        const dest = operands[0].raw;
        const src = operands[1].raw;
        const valA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const valB = operands[1].type === 'REGISTER'
          ? beforeState.registers[operands[1].value as keyof typeof beforeState.registers]
          : (operands[1].value as number);
        const result = afterState.registers[dest as keyof typeof afterState.registers];
        const flags = afterState.flags;

        let flagNotes = [];
        if (flags.carry) flagNotes.push('Carry flag (C) set due to 8-bit overflow');
        if (flags.zero) flagNotes.push('Zero flag (Z) set because result is 0');
        if (flags.negative) flagNotes.push('Negative flag (N) set (bit 7 high)');
        const flagSummary = flagNotes.length > 0 ? ` (${flagNotes.join(', ')})` : '';

        return {
          before: `Next: '${raw}'. The CPU is preparing to add operand ${src} (${valB}) to ${dest} (current value ${valA}). Participating components: ALU, Control Unit, ${dest}${operands[1].type === 'REGISTER' ? `, ${src}` : ''}, and Status Flags. Data RAM and MAR/MDR remain idle.`,
          during: `Stage: EXECUTE -> WRITE-BACK. The Control Unit directs ${valA} and ${valB} into ALU inputs A and B. The ALU computes addition: ${valA} + ${valB} = ${valA + valB}. Output result ${result} is driven onto internal bus.`,
          after: `The 8-bit result ${result} is written into register ${dest}.${flagSummary} ${operands[1].type === 'REGISTER' ? `Register ${src} remains unchanged.` : ''}`,
        };
      }

      case 'SUB': {
        const dest = operands[0].raw;
        const src = operands[1].raw;
        const valA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const valB = operands[1].type === 'REGISTER'
          ? beforeState.registers[operands[1].value as keyof typeof beforeState.registers]
          : (operands[1].value as number);
        const result = afterState.registers[dest as keyof typeof afterState.registers];
        const flags = afterState.flags;

        let flagNotes = [];
        if (flags.carry) flagNotes.push('Borrow occurred (C=1)');
        if (flags.zero) flagNotes.push('Zero flag (Z) set');
        if (flags.negative) flagNotes.push('Negative flag (N) set');
        const flagSummary = flagNotes.length > 0 ? ` (${flagNotes.join(', ')})` : '';

        return {
          before: `Next: '${raw}'. The CPU is preparing to subtract ${src} (${valB}) from ${dest} (current value ${valA}). Participating components: ALU, ${dest}, and Status Flags. Data RAM and MAR/MDR remain idle.`,
          during: `Stage: EXECUTE -> WRITE-BACK. The Control Unit routes ${valA} and ${valB} to the ALU. The ALU calculates: ${valA} - ${valB}. 8-bit truncated output ${result} latched into ${dest}.`,
          after: `Result ${result} written into ${dest}.${flagSummary}`,
        };
      }

      case 'INC':
      case 'DEC': {
        const dest = operands[0].raw;
        const valA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const result = afterState.registers[dest as keyof typeof afterState.registers];
        const delta = opcode === 'INC' ? '+1' : '-1';

        return {
          before: `Next: '${raw}'. The CPU is preparing to ${opcode === 'INC' ? 'increment' : 'decrement'} ${dest} (current value ${valA}) by 1. RAM and MAR/MDR remain idle.`,
          during: `Stage: EXECUTE -> WRITE-BACK. The ALU ${opcode === 'INC' ? 'increments' : 'decrements'} the register value by 1 (${valA} ${delta} = ${result}).`,
          after: `Register ${dest} ${opcode === 'INC' ? 'incremented' : 'decremented'} to ${result}.${afterState.flags.carry ? (opcode === 'INC' ? ' Overflowed from 255 to 0 (C=1, Z=1).' : ' Wrapped below 0 to 255 (Borrow C=1).') : ''}`,
        };
      }

      case 'AND':
      case 'OR':
      case 'XOR': {
        const dest = operands[0].raw;
        const src = operands[1].raw;
        const valA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const valB = operands[1].type === 'REGISTER'
          ? beforeState.registers[operands[1].value as keyof typeof beforeState.registers]
          : (operands[1].value as number);
        const result = afterState.registers[dest as keyof typeof afterState.registers];

        return {
          before: `Next: '${raw}'. The CPU is preparing to compute bitwise ${opcode} between ${dest} (0b${valA.toString(2).padStart(8, '0')}) and ${src} (0b${valB.toString(2).padStart(8, '0')}).`,
          during: `Stage: EXECUTE -> WRITE-BACK. The ALU executes bitwise logical ${opcode} across all 8 bit-lines simultaneously. Result: 0b${result.toString(2).padStart(8, '0')} (${result}).`,
          after: `Result 0b${result.toString(2).padStart(8, '0')} (${result}) stored into ${dest}. Zero flag is ${afterState.flags.zero ? '1' : '0'}.`,
        };
      }

      case 'NOT': {
        const dest = operands[0].raw;
        const valA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const result = afterState.registers[dest as keyof typeof afterState.registers];

        return {
          before: `Next: '${raw}'. The CPU is preparing to invert all 8 bits of ${dest} (current: 0b${valA.toString(2).padStart(8, '0')}).`,
          during: `Stage: EXECUTE. The ALU inverts each bit of the register using 1's complement.`,
          after: `Register ${dest} inverted to 0b${result.toString(2).padStart(8, '0')} (${result}).`,
        };
      }

      case 'JMP': {
        const target = operands[0].value;
        return {
          before: `Next: '${raw}'. The CPU is preparing an unconditional jump to instruction address ${target}.`,
          during: `Stage: EXECUTE. The Control Unit bypasses normal sequential execution and writes target address ${target} directly to the Program Counter (PC).`,
          after: `Program Counter (PC) updated to ${target}. The next instruction will be fetched from address ${target}.`,
        };
      }

      case 'JZ': {
        const target = operands[0].value;
        const taken = beforeState.flags.zero;
        return {
          before: `Next: '${raw}'. The CPU checks the Zero flag (Z=${beforeState.flags.zero ? '1' : '0'}) to decide whether to branch to address ${target}.`,
          during: `Stage: EXECUTE. Control Unit evaluates condition (Z == 1). ${taken ? `Zero flag is set: branch taken.` : `Zero flag is 0: branch NOT taken.`}`,
          after: taken
            ? `Branch taken: Program Counter (PC) updated to ${target}.`
            : `Branch not taken: Program Counter advances to next sequential instruction (${afterState.registers.PC}).`,
        };
      }

      case 'JNZ': {
        const target = operands[0].value;
        const taken = !beforeState.flags.zero;
        return {
          before: `Next: '${raw}'. The CPU checks the Zero flag (Z=${beforeState.flags.zero ? '1' : '0'}) to decide whether to branch to address ${target}.`,
          during: `Stage: EXECUTE. Control Unit evaluates condition (Z == 0). ${taken ? `Zero flag is clear: branch taken.` : `Zero flag is set: branch NOT taken.`}`,
          after: taken
            ? `Branch taken: Program Counter (PC) updated to ${target}.`
            : `Branch not taken: Program Counter advances to next sequential instruction (${afterState.registers.PC}).`,
        };
      }

      case 'HALT': {
        return {
          before: `Next: HALT. The CPU encountered a HALT instruction and will cleanly stop execution.`,
          during: `Stage: HALT. The Control Unit asserts the CPU halt line, disabling clock pulse generation and freezing instruction fetch.`,
          after: `CPU execution stopped. The program has completed successfully. All final register and memory states are preserved.`,
        };
      }

      default:
        return {
          before: `Preparing to execute ${raw}`,
          during: `Control Unit executing ${opcode}`,
          after: `Completed ${raw}`,
        };
    }
  }
}
