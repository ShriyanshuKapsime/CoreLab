import type { ComponentId, CPUStateSnapshot } from '../types/cpu.types';
import type { MicroStepEvent } from '../types/event.types';
import type { Instruction } from '../types/instruction.types';

export class ControlUnit {
  /**
   * Generates micro-steps (Fetch, Decode, Execute, Memory, Write-back)
   * for a given instruction and CPU state adhering to Harvard architecture.
   */
  public generateMicroSteps(
    instruction: Instruction,
    beforeState: CPUStateSnapshot,
    afterState: CPUStateSnapshot
  ): MicroStepEvent[] {
    const steps: MicroStepEvent[] = [];
    const pcVal = beforeState.registers.PC;

    // T0: FETCH (Instruction ROM -> IR, PC incremented; Data RAM and MAR/MDR remain IDLE)
    steps.push({
      stage: 'FETCH',
      tState: 'T0',
      subStageName: 'T0: Instruction Fetch',
      description: `Program Counter (0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}) addresses Instruction Memory. Instruction '${instruction.raw}' is latched into IR. PC increments to 0x${(pcVal + 1).toString(16).padStart(2, '0').toUpperCase()}.`,
      rtlOperations: [
        `MAR_ROM ← PC [0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}]`,
        `IR ← ROM[MAR_ROM] (${instruction.opcode})`,
        `PC ← PC + 1 [0x${(pcVal + 1).toString(16).padStart(2, '0').toUpperCase()}]`
      ],
      controlSignals: ['PC_OE', 'ROM_CE', 'ROM_OE', 'IR_LE', 'PC_INC'],
      activeComponents: ['PC', 'INSTRUCTION_MEMORY', 'IR', 'INSTRUCTION_BUS'],
      activeBuses: [
        {
          type: 'INSTRUCTION',
          source: 'PC',
          destination: 'INSTRUCTION_MEMORY',
          value: pcVal,
          description: `Instruction Address: PC (${pcVal}) -> Instruction Memory`,
        },
        {
          type: 'INSTRUCTION',
          source: 'INSTRUCTION_MEMORY',
          destination: 'IR',
          value: instruction.raw,
          description: `Instruction Data: Instruction Memory -> IR ("${instruction.raw}")`,
        },
      ],
    });

    // T1: DECODE (Control Unit decodes instruction in IR)
    steps.push({
      stage: 'DECODE',
      tState: 'T1',
      subStageName: 'T1: Instruction Decode',
      description: `Control Unit decodes opcode '${instruction.opcode}' with operands [${instruction.operands.map(o => o.raw).join(', ')}]. Asserts timing sequence and bus gating lines.`,
      rtlOperations: [
        `CU ← Decode(IR[7:4] == ${instruction.opcode})`,
        `ControlLines ← GenTiming(T1)`
      ],
      controlSignals: ['CU_DECODE_EN', 'TIMING_GEN', 'BUS_IDLE'],
      activeComponents: ['CONTROL_UNIT', 'IR', 'CONTROL_BUS'],
      activeBuses: [
        {
          type: 'INTERNAL',
          source: 'IR',
          destination: 'CONTROL_UNIT',
          value: instruction.opcode,
          description: `Internal decode line: IR -> Control Unit`,
        },
      ],
    });

    // T2 (EXECUTE), T3 (MEMORY), T4 (WRITE-BACK) depending on instruction opcode
    switch (instruction.opcode) {
      case 'MOV': {
        const dest = instruction.operands[0].raw as ComponentId;
        const src = instruction.operands[1].raw;
        const isRegToReg = instruction.operands[1].type === 'REGISTER';
        const srcVal = isRegToReg
          ? beforeState.registers[instruction.operands[1].value as keyof typeof beforeState.registers]
          : instruction.operands[1].value;
        const sourceComp = isRegToReg ? (src as ComponentId) : 'CONTROL_UNIT';

        const execComponents: ComponentId[] = isRegToReg 
          ? ['CONTROL_UNIT', 'INTERNAL_BUS', sourceComp, dest]
          : ['CONTROL_UNIT', 'INTERNAL_BUS', dest];

        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: Internal Bus Routing',
          description: isRegToReg
            ? `Source register ${src} asserts value ${srcVal} onto 8-bit Central Internal Bus directed to ${dest}.`
            : `Immediate value ${srcVal} is routed by Control Unit onto 8-bit Central Internal Bus.`,
          rtlOperations: [
            isRegToReg ? `BUS[7:0] ← ${src} (${srcVal})` : `BUS[7:0] ← Imm(${srcVal})`
          ],
          controlSignals: isRegToReg ? [`${src}_OE`, 'BUS_EN'] : ['CU_IMM_OE', 'BUS_EN'],
          activeComponents: execComponents,
          activeBuses: [
            {
              type: 'INTERNAL',
              source: sourceComp,
              destination: dest,
              value: srcVal,
              description: `Internal bus transfer: ${src} -> ${dest} (Value: ${srcVal})`,
            },
          ],
        });

        // T4: WRITE_BACK
        steps.push({
          stage: 'WRITE_BACK',
          tState: 'T4',
          subStageName: 'T4: Destination Register Latch',
          description: `Destination register ${dest} latches value ${srcVal} on clock rising edge. Status flags are unaffected by MOV.`,
          rtlOperations: [
            `${dest} ← BUS[7:0] (${srcVal})`
          ],
          controlSignals: [`${dest}_LE`, 'CLK_PULSE'],
          activeComponents: [dest],
          activeBuses: [],
        });
        break;
      }

      case 'LOAD': {
        const dest = instruction.operands[0].raw as ComponentId;
        let addr = 0;
        if (instruction.operands[1].type === 'MEMORY_INDIRECT') {
          const regName = instruction.operands[1].value as keyof typeof beforeState.registers;
          addr = beforeState.registers[regName];
        } else {
          addr = instruction.operands[1].value as number;
        }
        addr = (addr >>> 0) & 0xff;
        const loadedVal = afterState.registers[dest as keyof typeof afterState.registers];

        // T2: EXECUTE (Address latching into MAR)
        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: Memory Address Setup',
          description: `Effective Data RAM address 0x${addr.toString(16).padStart(2, '0').toUpperCase()} (${addr}) is latched into MAR and driven on the Address Bus.`,
          rtlOperations: [
            `MAR ← 0x${addr.toString(16).padStart(2, '0').toUpperCase()}`,
            `ADDRESS_BUS ← MAR`
          ],
          controlSignals: ['MAR_LE', 'ADDR_BUS_OE'],
          activeComponents: ['CONTROL_UNIT', 'MAR', 'ADDRESS_BUS', 'INTERNAL_BUS'],
          activeBuses: [
            {
              type: 'ADDRESS',
              source: 'MAR',
              destination: 'RAM',
              value: addr,
              description: `Address Bus: MAR (0x${addr.toString(16).padStart(2, '0').toUpperCase()}) -> RAM`,
            },
          ],
        });

        // T3: MEMORY (RAM read into MDR)
        steps.push({
          stage: 'MEMORY',
          tState: 'T3',
          subStageName: 'T3: Data RAM Read',
          description: `RAM read access asserted: SRAM cell at 0x${addr.toString(16).padStart(2, '0').toUpperCase()} drives data byte ${loadedVal} across Data Bus into MDR.`,
          rtlOperations: [
            `MDR ← RAM[MAR] (${loadedVal})`
          ],
          controlSignals: ['RAM_CS', 'RAM_OE', 'MDR_LE'],
          activeComponents: ['MAR', 'RAM', 'MDR', 'DATA_BUS', 'ADDRESS_BUS'],
          activeBuses: [
            {
              type: 'DATA',
              source: 'RAM',
              destination: 'MDR',
              value: loadedVal,
              description: `Data Bus: RAM[0x${addr.toString(16).padStart(2, '0').toUpperCase()}] (${loadedVal}) -> MDR`,
            },
          ],
        });

        // T4: WRITE_BACK
        steps.push({
          stage: 'WRITE_BACK',
          tState: 'T4',
          subStageName: 'T4: Register Write-Back',
          description: `MDR transfers loaded byte (${loadedVal}) across internal bus into register ${dest}.`,
          rtlOperations: [
            `${dest} ← MDR (${loadedVal})`
          ],
          controlSignals: ['MDR_OE', `${dest}_LE`],
          activeComponents: ['MDR', 'INTERNAL_BUS', dest],
          activeBuses: [
            {
              type: 'INTERNAL',
              source: 'MDR',
              destination: dest,
              value: loadedVal,
              description: `Internal Bus: MDR (${loadedVal}) -> ${dest}`,
            },
          ],
        });
        break;
      }

      case 'STORE': {
        const isRegSrc = instruction.operands[1].type === 'REGISTER';
        const src = instruction.operands[1].raw as ComponentId;
        let addr = 0;
        if (instruction.operands[0].type === 'MEMORY_INDIRECT') {
          const regName = instruction.operands[0].value as keyof typeof beforeState.registers;
          addr = beforeState.registers[regName];
        } else {
          addr = instruction.operands[0].value as number;
        }
        addr = addr & 0xff;
        const srcVal = isRegSrc
          ? beforeState.registers[src as keyof typeof beforeState.registers]
          : (instruction.operands[1].value as number);
        const sourceComp = isRegSrc ? src : 'CONTROL_UNIT';

        // T2: EXECUTE (MAR address setup & MDR source data buffer)
        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: Address & Data Bus Setup',
          description: `Target address 0x${addr.toString(16).padStart(2, '0').toUpperCase()} is loaded into MAR. Source data (${srcVal}) is loaded into MDR via internal bus.`,
          rtlOperations: [
            `MAR ← 0x${addr.toString(16).padStart(2, '0').toUpperCase()}`,
            `MDR ← ${isRegSrc ? src : 'Imm'} (${srcVal})`
          ],
          controlSignals: ['MAR_LE', isRegSrc ? `${src}_OE` : 'CU_IMM_OE', 'MDR_LE'],
          activeComponents: ['CONTROL_UNIT', 'MAR', 'MDR', sourceComp, 'INTERNAL_BUS'],
          activeBuses: [
            {
              type: 'INTERNAL',
              source: sourceComp,
              destination: 'MDR',
              value: srcVal,
              description: `Internal Bus: ${src} (${srcVal}) -> MDR`,
            },
          ],
        });

        // T3: MEMORY (RAM Write cycle)
        steps.push({
          stage: 'MEMORY',
          tState: 'T3',
          subStageName: 'T3: Data RAM Write Access',
          description: `RAM write cycle: MAR drives address 0x${addr.toString(16).padStart(2, '0').toUpperCase()}; MDR drives data ${srcVal}. RAM write-enable pulsed.`,
          rtlOperations: [
            `RAM[MAR] ← MDR (${srcVal})`
          ],
          controlSignals: ['RAM_CS', 'RAM_WE', 'MDR_OE', 'ADDR_BUS_OE'],
          activeComponents: ['MAR', 'MDR', 'RAM', 'ADDRESS_BUS', 'DATA_BUS'],
          activeBuses: [
            {
              type: 'ADDRESS',
              source: 'MAR',
              destination: 'RAM',
              value: addr,
              description: `Address Bus: MAR (0x${addr.toString(16).padStart(2, '0').toUpperCase()}) -> RAM`,
            },
            {
              type: 'DATA',
              source: 'MDR',
              destination: 'RAM',
              value: srcVal,
              description: `Data Bus: MDR (${srcVal}) -> RAM[0x${addr.toString(16).padStart(2, '0').toUpperCase()}]`,
            },
          ],
        });

        // T4: WRITE_BACK / COMPLETION
        steps.push({
          stage: 'WRITE_BACK',
          tState: 'T4',
          subStageName: 'T4: Write Cycle Completion',
          description: `RAM write confirmed at address 0x${addr.toString(16).padStart(2, '0').toUpperCase()} = ${srcVal}. Internal buses return to standby.`,
          rtlOperations: [
            `Memory Latch Confirmed: RAM[0x${addr.toString(16).padStart(2, '0').toUpperCase()}] == ${srcVal}`
          ],
          controlSignals: ['RAM_WE_DEASSERT', 'BUS_IDLE'],
          activeComponents: ['RAM'],
          activeBuses: [],
        });
        break;
      }

      case 'ADD':
      case 'SUB':
      case 'AND':
      case 'OR':
      case 'XOR': {
        const dest = instruction.operands[0].raw as ComponentId;
        const src = instruction.operands[1].raw;
        const opA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const isRegSrc = instruction.operands[1].type === 'REGISTER';
        const opB = isRegSrc
          ? beforeState.registers[instruction.operands[1].value as keyof typeof beforeState.registers]
          : (instruction.operands[1].value as number);
        const resultVal = afterState.registers[dest as keyof typeof afterState.registers];

        const aluComponents: ComponentId[] = isRegSrc
          ? ['ALU', 'CONTROL_UNIT', 'INTERNAL_BUS', dest, src as ComponentId, 'FLAGS']
          : ['ALU', 'CONTROL_UNIT', 'INTERNAL_BUS', dest, 'FLAGS'];

        // T2: EXECUTE (ALU Computation)
        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: ALU Computation',
          description: `ALU (IC 74LS181) executes ${instruction.opcode} on Operand A (${dest}=${opA}) and Operand B (${src}=${opB}). Result = ${resultVal}. Flags tested.`,
          rtlOperations: [
            `ALU_OUT ← ${opA} ${instruction.opcode} ${opB} (${resultVal})`,
            `Flags_Pending ← Test(Z, C, N, V)`
          ],
          controlSignals: [`${dest}_OE`, 'MUX_A_SEL', isRegSrc ? `${src}_OE` : 'CU_IMM_OE', 'MUX_B_SEL', `ALU_OP_${instruction.opcode}`],
          activeComponents: aluComponents,
          activeBuses: [
            {
              type: 'INTERNAL',
              source: dest,
              destination: 'ALU',
              value: opA,
              description: `Operand A Bus: ${dest} (${opA}) -> ALU In A`,
            },
            {
              type: 'INTERNAL',
              source: isRegSrc ? (src as ComponentId) : 'CONTROL_UNIT',
              destination: 'ALU',
              value: opB,
              description: `Operand B Bus: ${src} (${opB}) -> ALU In B`,
            },
          ],
        });

        // T4: WRITE_BACK (Result write & flag latch)
        steps.push({
          stage: 'WRITE_BACK',
          tState: 'T4',
          subStageName: 'T4: Result Latch & Flags Update',
          description: `ALU writes output ${resultVal} into destination register ${dest}. Status flags latched: Z=${afterState.flags.zero ? 1 : 0}, C=${afterState.flags.carry ? 1 : 0}, N=${afterState.flags.negative ? 1 : 0}, V=${afterState.flags.overflow ? 1 : 0}.`,
          rtlOperations: [
            `${dest} ← ALU_OUT (${resultVal})`,
            `FLAGS ← { Z: ${afterState.flags.zero ? 1 : 0}, C: ${afterState.flags.carry ? 1 : 0}, N: ${afterState.flags.negative ? 1 : 0}, V: ${afterState.flags.overflow ? 1 : 0} }`
          ],
          controlSignals: ['ALU_OE', `${dest}_LE`, 'FLAG_LE'],
          activeComponents: ['ALU', 'INTERNAL_BUS', dest, 'FLAGS'],
          activeBuses: [
            {
              type: 'INTERNAL',
              source: 'ALU',
              destination: dest,
              value: resultVal,
              description: `Internal Bus: ALU Result (${resultVal}) -> ${dest}`,
            },
          ],
        });
        break;
      }

      case 'INC':
      case 'DEC':
      case 'NOT': {
        const dest = instruction.operands[0].raw as ComponentId;
        const opA = beforeState.registers[dest as keyof typeof beforeState.registers];
        const resultVal = afterState.registers[dest as keyof typeof afterState.registers];

        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: ALU Single-Operand Operation',
          description: `ALU performs ${instruction.opcode} on register ${dest} (${opA}). Result = ${resultVal}. Status flags calculated.`,
          rtlOperations: [
            `ALU_OUT ← ${instruction.opcode}(${dest}:${opA}) (${resultVal})`
          ],
          controlSignals: [`${dest}_OE`, 'MUX_A_SEL', `ALU_OP_${instruction.opcode}`],
          activeComponents: ['ALU', 'CONTROL_UNIT', 'INTERNAL_BUS', dest, 'FLAGS'],
          activeBuses: [
            {
              type: 'INTERNAL',
              source: dest,
              destination: 'ALU',
              value: opA,
              description: `Input Bus: ${dest} (${opA}) -> ALU`,
            },
          ],
        });

        steps.push({
          stage: 'WRITE_BACK',
          tState: 'T4',
          subStageName: 'T4: Write-Back & Flags Update',
          description: `ALU writes updated value ${resultVal} into ${dest}. Status flags latched (Z=${afterState.flags.zero ? 1 : 0}, C=${afterState.flags.carry ? 1 : 0}, N=${afterState.flags.negative ? 1 : 0}, V=${afterState.flags.overflow ? 1 : 0}).`,
          rtlOperations: [
            `${dest} ← ALU_OUT (${resultVal})`,
            `FLAGS ← { Z: ${afterState.flags.zero ? 1 : 0}, C: ${afterState.flags.carry ? 1 : 0}, N: ${afterState.flags.negative ? 1 : 0}, V: ${afterState.flags.overflow ? 1 : 0} }`
          ],
          controlSignals: ['ALU_OE', `${dest}_LE`, 'FLAG_LE'],
          activeComponents: ['ALU', 'INTERNAL_BUS', dest, 'FLAGS'],
          activeBuses: [
            {
              type: 'INTERNAL',
              source: 'ALU',
              destination: dest,
              value: resultVal,
              description: `Internal Bus: ALU (${resultVal}) -> ${dest}`,
            },
          ],
        });
        break;
      }

      case 'JMP':
      case 'JZ':
      case 'JNZ': {
        const target = instruction.operands[0].value;
        const branchTaken = afterState.registers.PC === target;

        steps.push({
          stage: 'EXECUTE',
          tState: 'T2',
          subStageName: 'T2: Branch Evaluation',
          description: branchTaken
            ? `Branch condition met: target address 0x${Number(target).toString(16).padStart(2, '0').toUpperCase()} loaded into Program Counter.`
            : `Branch condition not met: PC continues sequentially to 0x${afterState.registers.PC.toString(16).padStart(2, '0').toUpperCase()}.`,
          rtlOperations: branchTaken ? [
            `PC ← Target [0x${Number(target).toString(16).padStart(2, '0').toUpperCase()}]`
          ] : [
            `PC unchanged (continues sequentially)`
          ],
          controlSignals: branchTaken ? ['CU_BRANCH_TAKEN', 'PC_LE'] : ['CU_BRANCH_FALLTHROUGH'],
          activeComponents: ['CONTROL_UNIT', 'PC', 'FLAGS'],
          activeBuses: branchTaken ? [
            {
              type: 'INTERNAL',
              source: 'CONTROL_UNIT',
              destination: 'PC',
              value: target,
              description: `Branch bus: Target ${target} -> PC`,
            },
          ] : [],
        });
        break;
      }

      case 'HALT': {
        steps.push({
          stage: 'HALTED',
          tState: 'T2',
          subStageName: 'T2: Clock Generator Halt',
          description: 'Control Unit stops internal clock generation. CPU enters permanent HALTED state. All registers and memory remain frozen.',
          rtlOperations: [
            'CLK_GEN ← 0 (Disabled)',
            'CPU_STATE ← HALTED'
          ],
          controlSignals: ['CLK_HALT', 'ALL_BUSES_TRI_STATE'],
          activeComponents: ['CONTROL_UNIT'],
          activeBuses: [],
        });
        break;
      }
    }

    return steps;
  }
}
