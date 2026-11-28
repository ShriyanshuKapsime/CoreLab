import type { ComponentId, CPUStateSnapshot } from '../types/cpu.types';
import type { InstructionExecutionResult } from '../types/event.types';
import type { Instruction } from '../types/instruction.types';

export interface ComponentInspectorModel {
  id: ComponentId;
  name: string;
  fullName: string;
  chipModel?: string;
  category: 'Register' | 'Control' | 'ALU & Logic' | 'Memory Subsystem' | 'Bus & Interconnect' | 'Status Flag';
  status: 'ACTIVE' | 'IDLE';
  whatIsIt: string;
  purpose: string;
  howItWorks: string;
  inputsAndOutputs: {
    inputs: string[];
    outputs: string[];
  };
  datapathRole: string;
  concreteExample: string;
  logicalVsPhysicalNote?: string;
  currentActivity: {
    statusText: string;
    inputs?: { label: string; value: string | number }[];
    operation?: string;
    output?: string | number;
    destination?: string;
    flags?: { label: string; value: boolean; reason: string }[];
    busTraffic?: string;
    currentValue?: string | number;
    hexValue?: string;
    binaryValue?: string;
  };
  hardwareSignals?: { name: string; state: string; description: string; pinType?: 'INPUT' | 'OUTPUT' | 'CONTROL' }[];
  educationalTakeaway?: string;
  whatHappened: string;
  idleReason?: string;
  relatedConcepts: { title: string; summary: string }[];
}

export function getComponentDetails(
  id: ComponentId,
  state: CPUStateSnapshot,
  lastResult: InstructionExecutionResult | null,
  currentInstruction: Instruction | null
): ComponentInspectorModel {
  const isActive = state.activeComponents.includes(id);
  const inst = lastResult?.instruction || currentInstruction;
  const opcode = inst?.opcode || 'NOP';

  switch (id) {
    case 'ALU': {
      const isAluOp = ['ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT'].includes(opcode);
      let opA = '—';
      let opB = '—';
      let output = '—';

      if (lastResult && isAluOp && inst) {
        const dest = inst.operands[0]?.raw || 'R0';
        opA = String(lastResult.previousState.registers[dest as keyof typeof lastResult.previousState.registers] ?? 0);
        if (inst.operands[1]) {
          opB = inst.operands[1].type === 'REGISTER'
            ? String(lastResult.previousState.registers[inst.operands[1].value as keyof typeof lastResult.previousState.registers] ?? 0)
            : String(inst.operands[1].value);
        } else {
          opB = opcode === 'INC' || opcode === 'DEC' ? '1' : '0';
        }
        output = String(lastResult.newState.registers[dest as keyof typeof lastResult.newState.registers] ?? 0);
      }

      return {
        id: 'ALU',
        name: 'ALU',
        fullName: 'Arithmetic Logic Unit',
        chipModel: 'IC 74LS181 Cascaded Dual 4-Bit ALU Core',
        category: 'ALU & Logic',
        status: isActive && isAluOp ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'The Arithmetic Logic Unit (ALU) is the primary computational core of the CPU, containing combinational logic gates for mathematics and bitwise operations.',
        purpose: 'Performs arithmetic (ADD, SUB, INC, DEC) and bitwise logic (AND, OR, XOR, NOT), and computes condition flags (Z, C, N, V) simultaneously in a single clock cycle.',
        howItWorks: 'Operands A and B enter the ALU. Function select lines S[3:0] and mode line M configure the internal gate matrix. The 8-bit parallel adder/subtractor or bitwise logic evaluates within 19ns propagation delay. Output F[7:0] stabilizes and condition flags are latched into the Status Register.',
        inputsAndOutputs: {
          inputs: ['Operand A [7:0] (from ACC/Register)', 'Operand B [7:0] (from Bus/Register)', 'Function Select S[3:0]', 'Mode Select M (0=Arith, 1=Logic)', 'Carry In Cin'],
          outputs: ['Result F [7:0] (to Destination Register)', 'Zero Flag Z (F == 0)', 'Carry Flag C (Unsigned Overflow)', 'Negative Flag N (F[7])', 'Overflow Flag V (Signed Overflow)'],
        },
        datapathRole: 'Positioned at the computational corelab of the datapath. Operands from registers pass through input multiplexers into the ALU, and its result is written back to a general-purpose register or Accumulator during T4.',
        concreteExample: isAluOp && inst
          ? `Current instruction: '${inst.raw}'. Evaluates Operand A (${opA}) and Operand B (${opB}) using ${opcode} to produce result ${output}. Status flags updated: Z=${state.flags.zero ? 1 : 0}, C=${state.flags.carry ? 1 : 0}, N=${state.flags.negative ? 1 : 0}, V=${state.flags.overflow ? 1 : 0}.`
          : `Standby. Previous or next instruction '${inst?.raw || 'HALT'}' does not perform an arithmetic or logic computation, so ALU logic gates remain idle.`,
        logicalVsPhysicalNote: 'In CoreLab, the custom 8-bit ALU represents dual cascaded 74LS181 4-bit ALUs with lookahead carry generators, operating seamlessly as a unified 8-bit unit.',
        currentActivity: isAluOp && lastResult && inst ? {
          statusText: `Computing ${opcode} on operands (${opA}, ${opB}) yielding output ${output}.`,
          inputs: [
            { label: 'Input A', value: opA },
            { label: 'Input B', value: opB },
          ],
          operation: opcode,
          output,
          destination: inst.operands[0]?.raw,
          flags: [
            { label: 'Zero (Z)', value: state.flags.zero, reason: state.flags.zero ? 'Result is 0x00 (Set)' : 'Result is non-zero' },
            { label: 'Carry (C)', value: state.flags.carry, reason: state.flags.carry ? 'Unsigned overflow or borrow occurred' : 'Within 8-bit range' },
            { label: 'Negative (N)', value: state.flags.negative, reason: state.flags.negative ? 'Bit 7 is 1 (Negative)' : 'Bit 7 is 0 (Positive)' },
            { label: 'Overflow (V)', value: state.flags.overflow, reason: state.flags.overflow ? 'Signed 2\'s complement overflow' : 'No signed overflow' },
          ],
        } : {
          statusText: 'ALU is currently on low-power standby awaiting an arithmetic or logic instruction.',
          flags: [
            { label: 'Zero (Z)', value: state.flags.zero, reason: state.flags.zero ? '1 (Set)' : '0 (Clear)' },
            { label: 'Carry (C)', value: state.flags.carry, reason: state.flags.carry ? '1 (Set)' : '0 (Clear)' },
            { label: 'Negative (N)', value: state.flags.negative, reason: state.flags.negative ? '1 (Set)' : '0 (Clear)' },
            { label: 'Overflow (V)', value: state.flags.overflow, reason: state.flags.overflow ? '1 (Set)' : '0 (Clear)' },
          ],
        },
        hardwareSignals: [
          { name: 'S[3:0]', state: isAluOp ? `OPCODE_${opcode}` : 'STANDBY (0000)', description: 'ALU function select lines from Control Unit', pinType: 'INPUT' },
          { name: 'M', state: ['AND', 'OR', 'XOR', 'NOT'].includes(opcode) ? 'HIGH (Logic)' : 'LOW (Arith)', description: 'Mode control line (Arithmetic vs Bitwise Logic)', pinType: 'INPUT' },
          { name: 'Cin', state: opcode === 'SUB' ? '1 (Borrow invert)' : '0', description: 'Carry input line', pinType: 'INPUT' },
          { name: 'ALU_OE', state: isAluOp && state.stage === 'EXECUTE' ? 'HIGH (Active)' : 'LOW (High-Z)', description: 'Enables ALU result output onto internal bus', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'The ALU is purely combinational logic: it has no clock or internal memory. Its output stabilizes as soon as inputs and function select signals arrive on its pins.',
        idleReason: isAluOp ? undefined : `The current instruction '${opcode}' is a ${opcode === 'MOV' ? 'register data transfer' : opcode === 'LOAD' || opcode === 'STORE' ? 'memory operation' : 'control flow'} instruction that bypasses the ALU to save energy and clock cycles.`,
        whatHappened: isAluOp && lastResult && inst
          ? `The ALU computed ${opA} ${opcode} ${opB} = ${output}. Result was asserted onto the internal bus and status flags (Z=${state.flags.zero ? 1 : 0}, C=${state.flags.carry ? 1 : 0}, N=${state.flags.negative ? 1 : 0}, V=${state.flags.overflow ? 1 : 0}) were latched.`
          : `The ALU remained unclocked and in low-power idle state during '${opcode}'.`,
        relatedConcepts: [
          { title: 'Ripple Carry vs Lookahead', summary: 'Modern ALUs use carry-lookahead logic to compute bit carries in parallel rather than rippling sequentially through all 8 stages.' },
          { title: 'Two\'s Complement Arithmetic', summary: 'Subtraction is executed through the adder by taking the two\'s complement of operand B: A - B = A + (~B + 1).' },
          { title: 'Status Flags Generation', summary: 'Flags are tested automatically in hardware simultaneously with result calculation.' },
        ],
      };
    }

    case 'R0':
    case 'R1':
    case 'R2':
    case 'R3': {
      const val = state.registers[id];
      const prevVal = lastResult ? lastResult.previousState.registers[id] : val;
      const wasModified = val !== prevVal;

      return {
        id,
        name: id,
        fullName: `General-Purpose Register ${id}`,
        chipModel: 'IC 74LS377 Octal D-Type Flip-Flop Array',
        category: 'Register',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: `An 8-bit general-purpose storage register within the CPU high-speed register file, composed of eight edge-triggered master-slave D flip-flops.`,
        purpose: 'Provides instantaneous single-cycle read and write operand access for assembly instructions without memory bus latency.',
        howItWorks: 'When addressed by instruction operand bits, the 2-to-4 register decoder enables this register. On clock edge during T4 (WRITE-BACK), data from the internal bus is latched into its flip-flops if REG_WR is high. If reading, REG_OE drives its stored byte onto the bus.',
        inputsAndOutputs: {
          inputs: ['Internal Data Bus D[7:0]', 'Write Enable REG_WR', 'Output Enable REG_OE', 'Clock CLK'],
          outputs: ['Internal Data Bus Q[7:0] (when OE is active)'],
        },
        datapathRole: `Directly accessible by assembly code. Holds operands for ALU calculations, values loaded from Data RAM, or intermediate counters.`,
        concreteExample: inst
          ? `Current instruction: '${inst.raw}'. Register ${id} holds value ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}, 0b${val.toString(2).padStart(8, '0')}). ${wasModified ? `Updated from previous value ${prevVal}.` : 'Retains stored byte.'}`
          : `Register ${id} holds value ${val}.`,
        logicalVsPhysicalNote: 'Logical general-purpose CPU register fabricated directly on the processor silicon core, historically equivalent to a TTL 74LS377 octal D latch.',
        currentActivity: {
          statusText: wasModified 
            ? `Updated from ${prevVal} to ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}).`
            : `Holding 8-bit value ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}).`,
          currentValue: val,
          hexValue: `0x${val.toString(16).padStart(2, '0').toUpperCase()}`,
          binaryValue: `0b${val.toString(2).padStart(8, '0')}`,
        },
        hardwareSignals: [
          { name: `${id}_OE`, state: isActive ? 'HIGH (Active Drive)' : 'LOW (Tri-state)', description: 'Connects register outputs to Internal Data Bus', pinType: 'CONTROL' },
          { name: `${id}_LE`, state: wasModified ? 'PULSED (Clock Edge)' : 'LOW', description: 'Latches new value on clock transition', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'Registers are the fastest storage in a computer, built directly into the processor datapath with sub-nanosecond access times.',
        idleReason: isActive ? undefined : `Register ${id} was not addressed by '${opcode}'. It remains unclocked with data frozen.`,
        whatHappened: wasModified
          ? `Latched new value ${val} via the internal data bus during T4 (WRITE-BACK).`
          : isActive
          ? `Supplied value (${val}) as an operand onto the internal bus.`
          : `Retained stored value (${val}) completely intact.`,
        relatedConcepts: [
          { title: 'Register File', summary: 'Multi-register internal storage array accessible in a single machine cycle.' },
          { title: 'D-Flip-Flop Storage', summary: 'Each bit is stored by a bistable D flip-flop latched on the system clock edge.' },
        ],
      };
    }

    case 'ACC': {
      const val = state.registers.ACC;
      const prevVal = lastResult ? lastResult.previousState.registers.ACC : val;
      const wasModified = val !== prevVal;

      return {
        id: 'ACC',
        name: 'ACC',
        fullName: 'Accumulator Register',
        chipModel: 'IC 74LS377 Octal Register with Direct ALU Coupling',
        category: 'Register',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'An 8-bit dedicated working register directly coupled to ALU Input Multiplexer A.',
        purpose: 'Holds intermediate arithmetic and logic results, enabling rapid accumulate loops without tying up the shared central data bus.',
        howItWorks: 'Direct hardwiring to ALU Input MUX A eliminates bus transit latency. When an arithmetic or logic result is produced, ACC latches the new output directly or via the internal bus on ACC_LE pulse.',
        inputsAndOutputs: {
          inputs: ['ALU Output Bus [7:0] or Central Bus [7:0]', 'Load Enable ACC_LE', 'Clear CLR', 'Clock CLK'],
          outputs: ['Direct Hardwired Feed to ALU MUX A [7:0]', 'Central Bus Output Driver Q[7:0]'],
        },
        datapathRole: 'The primary operational accumulator. Serves as default operand source and destination in traditional accumulator-based CPU architectures.',
        concreteExample: inst
          ? `Current instruction: '${inst.raw}'. Accumulator holds value ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}). ${wasModified ? `Updated from ${prevVal}.` : 'Preserves current value.'}`
          : `Accumulator holds value ${val}.`,
        logicalVsPhysicalNote: 'Logical CPU register built into the CPU datapath slice. Directly feeds ALU logic without external bus delays.',
        currentActivity: {
          statusText: wasModified 
            ? `Updated from ${prevVal} to ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}).`
            : `Holding 8-bit value ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()}).`,
          currentValue: val,
          hexValue: `0x${val.toString(16).padStart(2, '0').toUpperCase()}`,
          binaryValue: `0b${val.toString(2).padStart(8, '0')}`,
        },
        hardwareSignals: [
          { name: 'ACC_OE', state: isActive ? 'HIGH (Active)' : 'LOW (Tri-state)', description: 'Drives Accumulator value onto Central Bus', pinType: 'CONTROL' },
          { name: 'ACC_LE', state: wasModified ? 'PULSED (Clock Edge)' : 'LOW', description: 'Latches new ALU result into Accumulator', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'The accumulator avoids bus contention by having dedicated traces straight into the ALU input multiplexer.',
        whatHappened: wasModified ? `Updated Accumulator to ${val}.` : `Maintained stable value ${val}.`,
        relatedConcepts: [
          { title: 'Accumulator Architecture', summary: 'Classical processor design where one operand and result are implicitly stored in ACC.' },
          { title: 'Zero-Latency Feedback', summary: 'Feedback loops enable tight math accumulation loops.' },
        ],
      };
    }

    case 'PC': {
      const pcVal = state.registers.PC;
      return {
        id: 'PC',
        name: 'PC',
        fullName: 'Program Counter',
        chipModel: 'IC 74LS193 Synchronous 8-Bit Binary Counter',
        category: 'Register',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'An 8-bit special-purpose pointer register that holds the memory address of the next instruction byte to fetch from Instruction ROM.',
        purpose: 'Maintains sequential program execution flow by incrementing automatically, and implements loops and branching by loading target jump addresses.',
        howItWorks: 'During T0 (FETCH), PC drives address lines onto the Instruction Bus to ROM. On the clock trailing edge of T0, its internal incrementer computes PC + 1. If a jump instruction (JMP, JZ, JNZ) is active and condition is met, PC loads the jump target address instead.',
        inputsAndOutputs: {
          inputs: ['Branch Target Address [7:0] (from Instruction Operand)', 'Increment Pulse PC_INC', 'Jump Load Enable PC_LE', 'Clock CLK'],
          outputs: ['Instruction Memory Address Bus A[7:0]'],
        },
        datapathRole: 'Master instruction pointer. Drives the Instruction ROM address decoder. In this Harvard Architecture, PC never accesses Data RAM.',
        concreteExample: inst
          ? `Current instruction address: 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()} (${pcVal}). Executing '${inst.raw}'. Next sequential address: 0x${((pcVal + 1) & 0xff).toString(16).padStart(2, '0').toUpperCase()}.`
          : `Points to address 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}.`,
        logicalVsPhysicalNote: 'Logical CPU register built into the CPU instruction fetch unit, functionally equivalent to cascaded synchronous binary counters (74LS193/74LS161).',
        currentActivity: {
          statusText: `Points to Instruction Memory address 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()} (${pcVal}).`,
          currentValue: pcVal,
          hexValue: `0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}`,
          binaryValue: `0b${pcVal.toString(2).padStart(8, '0')}`,
        },
        hardwareSignals: [
          { name: 'PC_OE', state: state.stage === 'FETCH' ? 'HIGH (Active)' : 'LOW (Tri-state)', description: 'Outputs PC address onto Instruction Bus', pinType: 'CONTROL' },
          { name: 'PC_INC', state: state.stage === 'FETCH' ? 'PULSE' : 'LOW', description: 'Increments counter on clock trailing edge', pinType: 'CONTROL' },
          { name: 'PC_LE', state: opcode.startsWith('J') ? 'ACTIVE (Branch Load)' : 'LOW', description: 'Parallel load enable for branch jumps', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'The PC is automatically incremented in T0 (FETCH) so that the processor is immediately ready to fetch the subsequent byte in the next instruction cycle.',
        whatHappened: lastResult
          ? `PC advanced to 0x${state.registers.PC.toString(16).padStart(2, '0').toUpperCase()}${lastResult.instruction.opcode.startsWith('J') ? ' following branch resolution.' : '.'}`
          : 'Initialized to starting address 0x00.',
        relatedConcepts: [
          { title: 'Instruction Pointer', summary: 'Directs the CPU to the address of code to execute next.' },
          { title: 'Branching Mechanics', summary: 'Jumps overwrite PC with an immediate target address rather than incrementing.' },
        ],
      };
    }

    case 'IR': {
      return {
        id: 'IR',
        name: 'IR',
        fullName: 'Instruction Register',
        chipModel: 'IC 74LS374 Octal D-Type Latch with Field Splitter',
        category: 'Register',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'An 8-bit instruction latch register that captures the machine instruction byte fetched from Instruction ROM during T0.',
        purpose: 'Holds the instruction byte steady across T1–T4 so the Control Unit decoders have stable inputs throughout all clock cycles of the instruction.',
        howItWorks: 'During T0, bytecode from ROM is latched on the rising edge of IR_LE. The register splits the byte: upper nibble IR[7:4] feeds the Opcode Decoder PLA, and lower nibble IR[3:0] drives the operand addressing decoders.',
        inputsAndOutputs: {
          inputs: ['Instruction Memory Data Bus [7:0]', 'Latch Enable IR_LE', 'Clock CLK'],
          outputs: ['Opcode Lines IR[7:4] (to Control Unit Decoder)', 'Operand Lines IR[3:0] (to Datapath Selectors)'],
        },
        datapathRole: 'The critical buffer between Instruction Memory and the Control Unit micro-sequencer.',
        concreteExample: inst
          ? `Currently holds instruction '${inst.raw}'. Opcode field: ${inst.opcode}. Operand field: ${inst.operands.map(o => o.raw).join(', ') || 'None'}.`
          : `Ready for instruction fetch.`,
        logicalVsPhysicalNote: 'Logical CPU register within the CPU instruction pipeline, modeled after an octal 3-state D latch (74LS374).',
        currentActivity: {
          statusText: `Holding instruction: "${state.irString}".`,
          currentValue: state.irString,
          operation: inst?.opcode,
        },
        hardwareSignals: [
          { name: 'IR_LE', state: state.stage === 'FETCH' ? 'HIGH (Latch)' : 'LOW', description: 'Latches instruction from Instruction Bus', pinType: 'CONTROL' },
          { name: 'IR_OE', state: 'HIGH (Continuously to CU)', description: 'Direct wiring to Opcode Decoder logic', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'Without the IR, any subsequent changes to the bus lines would corrupt the instruction while the Control Unit is still executing it.',
        whatHappened: lastResult
          ? `Latched fetched instruction byte "${lastResult.instruction.raw}" from Instruction ROM.`
          : 'Ready for initial instruction fetch.',
        relatedConcepts: [
          { title: 'Instruction Buffering', summary: 'Prevents instruction memory access glitches from disrupting ongoing decoding.' },
          { title: 'Opcode Field', summary: 'The bit-pattern indicating which operation the CPU is asked to perform.' },
        ],
      };
    }

    case 'MAR': {
      const isMemOp = opcode === 'LOAD' || opcode === 'STORE';
      const marVal = state.registers.MAR;
      return {
        id: 'MAR',
        name: 'MAR',
        fullName: 'Memory Address Register',
        chipModel: 'IC 74LS374 8-Bit Address Buffer Register',
        category: 'Memory Subsystem',
        status: isMemOp && isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'An 8-bit logical CPU register that holds the physical address directed to the external Data RAM Address Bus.',
        purpose: 'Isolates the CPU internal core from the external Data RAM chip and drives address lines steady during memory read/write cycles.',
        howItWorks: 'During the EXECUTE stage of LOAD or STORE, the target memory address is gated from the internal bus into MAR on MAR_LE pulse. MAR outputs drive external Data RAM address pins A[7:0].',
        inputsAndOutputs: {
          inputs: ['Internal Data Bus [7:0]', 'Latch Enable MAR_LE', 'Clock CLK'],
          outputs: ['External Data RAM Address Bus A[7:0] (0x00 to 0xFF)'],
        },
        datapathRole: 'Address interface between CPU internal execution core and external Data RAM. In Harvard architecture, it never addresses Instruction ROM.',
        concreteExample: isMemOp && inst
          ? `Active memory operation '${inst.raw}'. MAR holds Data RAM target address 0x${marVal.toString(16).padStart(2, '0').toUpperCase()} (${marVal}).`
          : `MAR holds address 0x${marVal.toString(16).padStart(2, '0').toUpperCase()}. Standby during non-memory instructions.`,
        logicalVsPhysicalNote: 'Logical CPU register, NOT an external memory chip! Fabricated on the CPU die to buffer external PCB address lines.',
        currentActivity: isMemOp ? {
          statusText: `Holding Data RAM target address 0x${marVal.toString(16).padStart(2, '0').toUpperCase()} (${marVal}).`,
          currentValue: marVal,
          hexValue: `0x${marVal.toString(16).padStart(2, '0').toUpperCase()}`,
        } : {
          statusText: 'MAR is idle.',
          currentValue: marVal,
          hexValue: `0x${marVal.toString(16).padStart(2, '0').toUpperCase()}`,
        },
        hardwareSignals: [
          { name: 'MAR_LE', state: state.stage === 'EXECUTE' && isMemOp ? 'ACTIVE (Pulsed)' : 'INACTIVE', description: 'Latches address from internal bus', pinType: 'CONTROL' },
          { name: 'ADDR_BUS_OE', state: isMemOp ? 'ACTIVE (Driving)' : 'HIGH-Z', description: 'Drives RAM address bus lines A[7:0]', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'Harvard Architecture distinction: MAR only accesses Data RAM, never Instruction ROM. Program instructions are fetched independently via PC.',
        idleReason: isMemOp ? undefined : `MAR is idle because '${opcode}' is a register/ALU instruction. In this Harvard architecture, MAR only activates during LOAD and STORE operations.`,
        whatHappened: isMemOp && lastResult
          ? `Latched address 0x${marVal.toString(16).padStart(2, '0').toUpperCase()} and drove the Data RAM Address Bus.`
          : `Retained existing value (${marVal}) without driving the Address Bus.`,
        relatedConcepts: [
          { title: 'Address Bus Demultiplexing', summary: 'Drives the address decoder logic inside the 256-byte SRAM chip.' },
          { title: 'Memory Isolation', summary: 'Keeps external RAM address steady while internal registers change.' },
        ],
      };
    }

    case 'MDR': {
      const isMemOp = opcode === 'LOAD' || opcode === 'STORE';
      const mdrVal = state.registers.MDR;
      return {
        id: 'MDR',
        name: 'MDR',
        fullName: 'Memory Data Register',
        chipModel: 'IC 74LS245 Octal Bi-Directional Bus Transceiver',
        category: 'Memory Subsystem',
        status: isMemOp && isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'An 8-bit bidirectional transceiver buffer register connected between the CPU internal bus and external Data RAM data lines.',
        purpose: 'Buffers data fetched from RAM on LOAD before routing to a CPU register, or buffers data from a register on STORE before writing to RAM.',
        howItWorks: 'Operates in two modes controlled by direction line DIR: On LOAD (DIR=IN), captures byte from RAM and buffers it onto the internal bus. On STORE (DIR=OUT), captures byte from source register and drives it to Data RAM.',
        inputsAndOutputs: {
          inputs: ['Internal Data Bus [7:0] or External RAM Data Bus [7:0]', 'Direction Line DIR', 'Enable MDR_OE', 'Clock CLK'],
          outputs: ['Internal Data Bus [7:0] or External RAM Data Bus [7:0]'],
        },
        datapathRole: 'The sole bidirectional data conduit connecting internal CPU registers and external Data RAM.',
        concreteExample: isMemOp && inst
          ? `Active memory operation '${inst.raw}'. MDR is ${opcode === 'STORE' ? 'writing' : 'reading'} data byte ${mdrVal} (0x${mdrVal.toString(16).padStart(2, '0').toUpperCase()}). Direction: ${opcode === 'STORE' ? 'CPU → RAM' : 'RAM → CPU'}.`
          : `MDR holds byte ${mdrVal}. Standby during non-memory instructions.`,
        logicalVsPhysicalNote: 'Logical CPU register and bus transceiver, NOT an independent RAM chip. Fabricated on the CPU die.',
        currentActivity: isMemOp ? {
          statusText: `${opcode === 'STORE' ? 'Buffering data to write into RAM' : 'Buffering data read from RAM'}: ${mdrVal}.`,
          currentValue: mdrVal,
          hexValue: `0x${mdrVal.toString(16).padStart(2, '0').toUpperCase()}`,
        } : {
          statusText: 'MDR is idle.',
          currentValue: mdrVal,
          hexValue: `0x${mdrVal.toString(16).padStart(2, '0').toUpperCase()}`,
        },
        hardwareSignals: [
          { name: 'DIR', state: opcode === 'STORE' ? 'OUT (CPU->RAM)' : 'IN (RAM->CPU)', description: 'Bi-directional bus direction control', pinType: 'CONTROL' },
          { name: 'MDR_OE', state: isMemOp ? 'ACTIVE' : 'HIGH-Z', description: 'Transceiver enable line', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'The MDR solves electronic timing mismatches between fast CPU flip-flops and slower external SRAM access times.',
        idleReason: isMemOp ? undefined : `MDR is idle because instruction '${opcode}' does not perform a data memory read or write.`,
        whatHappened: isMemOp && lastResult
          ? `Transferred data byte ${mdrVal} between CPU internal bus and Data RAM.`
          : `Remained in high-impedance standby.`,
        relatedConcepts: [
          { title: 'Bi-directional Buses', summary: 'Transceivers allow 8 copper traces to carry data in both directions alternately without shorts.' },
          { title: 'Memory Buffering', summary: 'Prevents noise on external PCB traces from causing register metastability.' },
        ],
      };
    }

    case 'RAM': {
      const isMemOp = opcode === 'LOAD' || opcode === 'STORE';
      const activeAddr = state.registers.MAR;
      const memVal = state.memory[activeAddr] ?? 0;
      return {
        id: 'RAM',
        name: 'RAM',
        fullName: '256-Byte Physical Data RAM',
        chipModel: 'CoreLab-256 Static RAM (256×8 Bits, 0x00–0xFF)',
        category: 'Memory Subsystem',
        status: isMemOp && isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: '256 addressable bytes of volatile Static RAM (SRAM) for application variables, arrays, and lookup tables (addresses 0x00 through 0xFF).',
        purpose: 'Provides persistent read/write data storage across instruction cycles in the Harvard Architecture data memory space.',
        howItWorks: 'Address lines A[7:0] from MAR enter internal 4-to-16 row and column decoders to select 1 of 256 physical byte cells. On LOAD, sense amplifiers read the 6T bistable cells and drive Data Bus D[7:0]. On STORE, write enable WE strobes the byte from MDR into the cell.',
        inputsAndOutputs: {
          inputs: ['Address Bus A[7:0] (from MAR)', 'Chip Select CS', 'Write Enable WE', 'Output Enable OE'],
          outputs: ['Data Bus D[7:0] (Bidirectional to MDR)'],
        },
        datapathRole: 'External data memory subsystem. Completely separate from Instruction ROM, enabling concurrent memory data operations and instruction fetches.',
        concreteExample: isMemOp && inst
          ? `Active memory operation '${inst.raw}'. ${opcode === 'STORE' ? `Writing byte ${state.registers.MDR} into address 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()}` : `Reading byte ${memVal} from address 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()}`}.`
          : `RAM in retention standby. Current MAR points to address 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()} (holding ${memVal}).`,
        logicalVsPhysicalNote: 'Physical 256-byte SRAM memory subsystem. Accurately modeled with 256 physical bytes (0x00–0xFF).',
        currentActivity: isMemOp ? {
          statusText: `${opcode === 'STORE' ? 'Write cycle' : 'Read cycle'} active at address 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()}: value = ${memVal}.`,
          currentValue: memVal,
          hexValue: `0x${memVal.toString(16).padStart(2, '0').toUpperCase()}`,
        } : {
          statusText: `SRAM in low-power retention standby. MAR points to 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()}.`,
          currentValue: memVal,
          hexValue: `0x${memVal.toString(16).padStart(2, '0').toUpperCase()}`,
        },
        hardwareSignals: [
          { name: 'CS (Chip Select)', state: isMemOp ? 'LOW (Active)' : 'HIGH (Standby)', description: 'Enables SRAM internal read/write circuits', pinType: 'INPUT' },
          { name: 'WE (Write Enable)', state: opcode === 'STORE' && state.stage === 'MEMORY' ? 'LOW (Active Write)' : 'HIGH (Read/Standby)', description: 'Strobes write into selected storage cell', pinType: 'INPUT' },
          { name: 'OE (Output Enable)', state: opcode === 'LOAD' && state.stage === 'MEMORY' ? 'LOW (Active Read)' : 'HIGH', description: 'Drives cell output onto Data Bus', pinType: 'INPUT' },
        ],
        educationalTakeaway: 'Static RAM (SRAM) uses 6-transistor (6T) bistable latches for each bit, so it retains data without requiring dynamic refresh cycles unlike DRAM.',
        idleReason: isMemOp ? undefined : 'Data RAM is completely separate from instruction memory in Harvard architecture. It stays idle during register and jump instructions.',
        whatHappened: isMemOp && lastResult
          ? opcode === 'STORE'
            ? `Wrote byte ${state.registers.MDR} into RAM cell 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()}.`
            : `Supplied byte ${memVal} from cell 0x${activeAddr.toString(16).padStart(2, '0').toUpperCase()} to MDR.`
          : 'Preserved all 256 bytes in static retention.',
        relatedConcepts: [
          { title: 'SRAM vs DRAM', summary: 'SRAM is faster and simpler than DRAM but consumes more silicon area per bit.' },
          { title: 'Address Decoding', summary: 'Internal row/column decoders select 1 out of 256 physical byte locations.' },
        ],
      };
    }

    case 'CONTROL_UNIT': {
      return {
        id: 'CONTROL_UNIT',
        name: 'CU',
        fullName: 'Control Unit & Sequencer',
        chipModel: 'Hardwired Micro-Sequencer & PLA Control Matrix',
        category: 'Control',
        status: 'ACTIVE',
        whatIsIt: 'The master supervisory nerve center of the CPU, containing instruction decoders, T-state ring counters, and bus gating logic.',
        purpose: 'Decodes opcode bits into electrical control signals (OE, LE, WE) that open and close bus gates at exact clock edges.',
        howItWorks: 'A 5-state ring counter sequences the machine cycle (T0–T4). The Opcode Decoder PLA evaluates opcode bits from IR along with condition flags (Z, C, N, V) to activate the specific control lines needed for each micro-operation step.',
        inputsAndOutputs: {
          inputs: ['Opcode Field IR[7:4]', 'Condition Flags (Z, C, N, V)', 'Master Two-Phase Clock CLK'],
          outputs: ['PC_INC, PC_LE', 'IR_LE', 'MAR_LE', 'MDR_OE, DIR', 'RAM_WE, RAM_CS', 'REG_WR, REG_OE', 'ALU_S[3:0], ALU_M'],
        },
        datapathRole: 'The central conductor orchestrating bus opens, register writes, ALU operations, and memory strobes.',
        concreteExample: inst
          ? `Currently executing '${inst.raw}'. Active stage: ${state.stage} (T-State: ${state.microStep?.tState || 'T0'}). Generates control assertions for ${inst.opcode}.`
          : `Control Unit awaiting start.`,
        logicalVsPhysicalNote: 'Hardwired control unit logic matrix fabricated as the primary control center of the CPU core.',
        currentActivity: {
          statusText: `Decoding "${state.irString}". Stage: ${state.stage}.`,
          operation: inst?.opcode,
        },
        hardwareSignals: [
          { name: 'RING_COUNTER', state: state.microStep ? state.microStep.tState : 'T0', description: 'Current machine cycle T-State', pinType: 'CONTROL' },
          { name: 'CLK_GEN', state: state.isHalted ? 'OFF (Halted)' : 'ACTIVE (1 MHz)', description: 'Master two-phase clock generator', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'In a hardwired CPU, the Control Unit is a combinational PLA/ROM matrix that takes (Opcode + T-State + Flags) as input and outputs 20+ enable wires.',
        whatHappened: lastResult
          ? `Decoded opcode ${lastResult.instruction.opcode} and generated required control line assertions.`
          : 'Awaiting execution start.',
        relatedConcepts: [
          { title: 'Hardwired vs Microprogrammed', summary: 'Hardwired CUs use logic gates for maximum speed; microprogrammed CUs use a microcode ROM for flexibility.' },
          { title: 'T-State Sequence', summary: 'Each machine instruction is broken down into T0 through T4 clock pulse states.' },
        ],
      };
    }

    case 'INTERNAL_BUS':
    case 'ADDRESS_BUS':
    case 'DATA_BUS':
    case 'INSTRUCTION_BUS':
    case 'CONTROL_BUS': {
      return {
        id,
        name: 'Internal Bus',
        fullName: '8-Bit Central Internal Data Bus',
        chipModel: 'Parallel Tri-State Copper Backplane (IC 74LS244/245)',
        category: 'Bus & Interconnect',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'A parallel 8-lane copper highway connecting the outputs and inputs of all CPU registers, ALU, and memory interfaces.',
        purpose: 'Enables any CPU component to transfer 8-bit data words to any other component without requiring dedicated point-to-point wires between every pair.',
        howItWorks: 'Uses Tri-State (Three-State) logic: High-Impedance (High-Z), Logic 0, and Logic 1. Inactive components enter High-Z to disconnect electrically. At any clock instant, the Control Unit asserts EXACTLY ONE component\'s Output Enable (OE), while one or more components listen.',
        inputsAndOutputs: {
          inputs: ['8 parallel copper lines D[7:0] driven by active source register or ALU'],
          outputs: ['8 parallel copper lines D[7:0] received by listening destination register'],
        },
        datapathRole: 'Universal internal data communication conduit.',
        concreteExample: inst
          ? `Current instruction: '${inst.raw}'. ${isActive ? 'Transferring data across the 8-bit internal copper bus lines.' : 'Bus lines in high-impedance standby.'}`
          : 'Bus idle.',
        logicalVsPhysicalNote: 'Physical 8-lane copper backplane on the CPU die, protected by bus pull-up resistors to prevent floating voltage states.',
        currentActivity: {
          statusText: isActive ? 'Transferring 8-bit data word.' : 'Bus in high-impedance standby.',
        },
        hardwareSignals: [
          { name: 'BUS_OE', state: isActive ? 'HIGH (Driving)' : 'LOW (High-Z)', description: 'Active tri-state driver enabled', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'Without tri-state logic, connecting two chip outputs directly would cause a catastrophic short circuit if one tried to drive 5V while the other drove 0V!',
        whatHappened: isActive ? 'Transferred data byte across internal bus.' : 'Maintained high-impedance state.',
        relatedConcepts: [
          { title: 'Tri-State Logic', summary: 'High-impedance (High-Z) mode allows multiple chips to share copper wires without shorts.' },
          { title: 'Bus Contention', summary: 'A hardware error when two devices attempt to drive the bus simultaneously.' },
        ],
      };
    }

    case 'INSTRUCTION_MEMORY': {
      const pcVal = state.registers.PC;
      const isFetch = state.stage === 'FETCH';
      return {
        id: 'INSTRUCTION_MEMORY',
        name: 'Program ROM',
        fullName: 'Harvard Instruction Memory Subsystem',
        chipModel: 'IC 2716 16K (2K×8) UV-Erasable EPROM',
        category: 'Memory Subsystem',
        status: isFetch || isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'Dedicated read-only memory (ROM/EPROM) holding the executable machine instructions. In Harvard Architecture, it is physically separated from Data RAM.',
        purpose: 'Provides concurrent, contention-free instruction fetching driven directly by the Program Counter (PC) via the Instruction Bus.',
        howItWorks: 'PC drives address lines A[7:0]. Internal row and column decoders select the instruction byte. Output Enable OE pulses low during T0 (FETCH) to drive the instruction byte onto the Instruction Bus into IR.',
        inputsAndOutputs: {
          inputs: ['Address Bus A[7:0] (from PC)', 'Chip Enable CE', 'Output Enable OE'],
          outputs: ['Instruction Bus Data [7:0] (to IR)'],
        },
        datapathRole: 'The source of all executable instructions. Feeds IR continuously at the start of every instruction cycle.',
        concreteExample: inst
          ? `Supplying instruction '${inst.raw}' at address 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}.`
          : `ROM holding program code.`,
        logicalVsPhysicalNote: 'Physical UV-erasable EPROM memory chip with dedicated address and instruction bus lines.',
        currentActivity: isFetch ? {
          statusText: `Fetching instruction at address 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()} (${pcVal}) onto the Instruction Bus into IR.`,
          currentValue: state.irString,
          hexValue: `0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}`,
        } : {
          statusText: `Instruction ROM ready. Currently holding program machine bytecode at address 0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}.`,
          currentValue: state.irString,
          hexValue: `0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}`,
        },
        hardwareSignals: [
          { name: 'CE (Chip Enable)', state: isFetch ? 'LOW (Active)' : 'HIGH (Standby)', description: 'Activates internal sense amplifiers and row decoders', pinType: 'INPUT' },
          { name: 'OE (Output Enable)', state: isFetch ? 'LOW (Active Drive)' : 'HIGH', description: 'Enables tristate buffers to drive instruction byte onto bus', pinType: 'INPUT' },
          { name: 'A[7:0]', state: `0x${pcVal.toString(16).padStart(2, '0').toUpperCase()}`, description: '8-bit address lines driven directly from Program Counter', pinType: 'INPUT' },
        ],
        educationalTakeaway: 'The Harvard architecture provides separate memories and buses for instructions and data. This allows fetching the next instruction simultaneously while reading or writing Data RAM.',
        idleReason: isFetch ? undefined : 'Instruction ROM is only accessed during the FETCH (T0) machine cycle, leaving it in low-power standby during EXECUTE and WRITE_BACK.',
        whatHappened: isFetch
          ? `Supplied instruction byte '${state.irString}' to Instruction Register (IR).`
          : 'Preserved stable bytecode outputs.',
        relatedConcepts: [
          { title: 'Harvard vs Von Neumann', summary: 'Von Neumann shares a single bus for code and data; Harvard uses dual independent memory subsystems.' },
          { title: 'EPROM Architecture', summary: 'Floating-gate avalanche-injection MOS (FAMOS) cells retain charge indefinitely until exposed to high-intensity UV light.' },
        ],
      };
    }

    case 'FLAGS':
    case 'FLAG_Z':
    case 'FLAG_C':
    case 'FLAG_N':
    case 'FLAG_V': {
      return {
        id,
        name: 'Flags',
        fullName: 'Status Flags Register (Z, C, N, V)',
        chipModel: 'IC 74LS74 Dual D-Type Flip-Flop Condition Register',
        category: 'Status Flag',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'A 4-bit status condition register consisting of Zero (Z), Carry (C), Negative (N), and Overflow (V) condition flip-flops.',
        purpose: 'Provides mathematical state feedback from the ALU to enable software branching (JZ, JNZ) and multi-byte arithmetic.',
        howItWorks: 'The ALU computes all 4 condition flags simultaneously with the arithmetic/logic result. On clock pulse at the end of an arithmetic instruction, the 4 flags are latched into individual D flip-flops.',
        inputsAndOutputs: {
          inputs: ['ALU Zero Detect Line', 'ALU Carry Out Line', 'ALU Result MSB (Bit 7)', 'ALU Signed Overflow Line', 'Flag Write Strobe'],
          outputs: ['Flag status lines (Z, C, N, V) directly feeding Control Unit Branch Multiplexer'],
        },
        datapathRole: 'Direct feedback mechanism from the computational core back to the Control Unit sequencer.',
        concreteExample: `Current flags: Z=${state.flags.zero ? 1 : 0}, C=${state.flags.carry ? 1 : 0}, N=${state.flags.negative ? 1 : 0}, V=${state.flags.overflow ? 1 : 0}.`,
        logicalVsPhysicalNote: 'Logical CPU status condition register on the CPU datapath.',
        currentActivity: {
          statusText: `Z=${state.flags.zero ? 1 : 0}, C=${state.flags.carry ? 1 : 0}, N=${state.flags.negative ? 1 : 0}, V=${state.flags.overflow ? 1 : 0}.`,
          flags: [
            { label: 'Zero (Z)', value: state.flags.zero, reason: state.flags.zero ? 'Result is 0x00 (Set)' : 'Result is non-zero' },
            { label: 'Carry (C)', value: state.flags.carry, reason: state.flags.carry ? 'Unsigned overflow / borrow' : 'Within 8-bit range' },
            { label: 'Negative (N)', value: state.flags.negative, reason: state.flags.negative ? 'Bit 7 is 1 (Negative)' : 'Bit 7 is 0 (Positive)' },
            { label: 'Overflow (V)', value: state.flags.overflow, reason: state.flags.overflow ? 'Signed two\'s complement overflow' : 'Valid signed range' },
          ],
        },
        hardwareSignals: [
          { name: 'FLAG_WE', state: ['ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT'].includes(opcode) ? 'ACTIVE' : 'INACTIVE', description: 'Strobes flags latching on arithmetic operations', pinType: 'CONTROL' },
        ],
        educationalTakeaway: 'Flags retain their values until the NEXT arithmetic or comparison instruction updates them. Data movement instructions like MOV and LOAD do not modify flags!',
        whatHappened: lastResult
          ? ['ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT'].includes(lastResult.instruction.opcode)
            ? `Updated by ALU during ${lastResult.instruction.opcode}: Z=${state.flags.zero ? 1 : 0}, C=${state.flags.carry ? 1 : 0}, N=${state.flags.negative ? 1 : 0}, V=${state.flags.overflow ? 1 : 0}.`
            : `Preserved existing flags. Instruction ${lastResult.instruction.opcode} does not modify flags.`
          : 'Initialized to zero.',
        relatedConcepts: [
          { title: 'Condition Codes', summary: 'Also known as the Program Status Word (PSW) or Condition Code Register (CCR).' },
          { title: 'Branching on Flags', summary: 'Branch instructions evaluate flags to implement if-statements and while-loops in assembly.' },
        ],
      };
    }

    default:
      return {
        id,
        name: String(id),
        fullName: String(id),
        category: 'Control',
        status: isActive ? 'ACTIVE' : 'IDLE',
        whatIsIt: 'CPU Architecture Component.',
        purpose: 'Participates in CPU instruction execution.',
        howItWorks: 'Operates synchronously under the master CPU clock.',
        inputsAndOutputs: { inputs: ['Clock', 'Data'], outputs: ['Output'] },
        datapathRole: 'Core datapath element.',
        concreteExample: `Active during ${opcode}.`,
        currentActivity: { statusText: isActive ? 'Active' : 'Idle' },
        whatHappened: 'Executed machine cycle.',
        relatedConcepts: [{ title: 'Computer Organisation', summary: 'Core processor microarchitecture component.' }],
      };
  }
}
