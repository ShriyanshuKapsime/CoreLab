import type { ComponentId } from '../../../cpu/types/cpu.types';

export type ComponentCategory =
  | 'processing'
  | 'registers'
  | 'memory'
  | 'datapath'
  | 'control_status';

export interface ComponentSpecification {
  label: string;
  value: string;
  detail?: string;
}

export interface ComponentExplorerItem {
  id: string;
  componentKey: ComponentId;
  name: string;
  badge: string;
  category: ComponentCategory;
  categoryName: string;
  tagline: string;
  physicalPackage: string;
  logicalVsPhysical: 'Physical IC' | 'Logical Register' | 'Bus Network' | 'Subsystem Block';
  specs: ComponentSpecification[];
  roleInDatapath: string;
  activePhase: string;
  microOpsInvolved: string[];
  hardwareDescription: {
    overview: string;
    internalArchitecture: string[];
    pinoutAndInterface: string[];
    gateLevelTheory: string;
  };
  pedagogicalInsights: {
    commonMisconceptions: string[];
    practicalImportance: string;
    examTips: string[];
  };
  simulatorInteractionNotes: string;
}

export const COMPONENT_CATEGORIES: { id: ComponentCategory; name: string; description: string; count: number }[] = [
  {
    id: 'processing',
    name: 'Processing Units',
    description: 'Execution core, arithmetic logic, and instruction micro-sequencing',
    count: 3
  },
  {
    id: 'registers',
    name: 'CPU Registers',
    description: 'High-speed storage elements, program counters, and memory buffer registers',
    count: 6
  },
  {
    id: 'memory',
    name: 'Memory Subsystems',
    description: 'Harvard separated ROM instruction memory and SRAM data storage',
    count: 2
  },
  {
    id: 'datapath',
    name: 'Datapath & Buses',
    description: 'Central 8-bit interconnect, address routing, and input multiplexers',
    count: 4
  }
];

export const COMPONENT_EXPLORER_ITEMS: ComponentExplorerItem[] = [
  // 1. ALU
  {
    id: 'comp-alu',
    componentKey: 'ALU',
    name: 'Arithmetic Logic Unit (ALU)',
    badge: 'IC 74LS181 Class',
    category: 'processing',
    categoryName: 'Processing Units',
    tagline: 'The mathematical and bitwise computational engine of the 8-bit processor.',
    physicalPackage: '24-Pin Ceramic DIP (Dual In-Line Package) / IC 74LS181 Equivalent',
    logicalVsPhysical: 'Physical IC',
    specs: [
      { label: 'Word Width', value: '8-bit', detail: 'Processes two 8-bit input operands A and B' },
      { label: 'Operations', value: 'ADD, SUB, AND, OR, XOR, NOT, INC, DEC', detail: '8 hardware operations' },
      { label: 'Carry Architecture', value: 'Lookahead Carry Generator', detail: 'Fast parallel carry propagation' },
      { label: 'Flags Driven', value: 'Z (Zero), C (Carry), N (Negative), V (Overflow)', detail: 'Direct status bus' }
    ],
    roleInDatapath: 'Positioned centrally in the datapath between MUX A / MUX B and the Status Flags Register. Computes arithmetic sums, differences, and boolean logic, routing the 8-bit result onto the central data bus.',
    activePhase: 'T2 (Execute Phase)',
    microOpsInvolved: [
      'ALU_OUT <- ACC + Reg (ADD)',
      'ALU_OUT <- Reg - Reg (SUB)',
      'ALU_OUT <- Reg & Reg (AND)',
      'Flags <- ALU_FLAGS'
    ],
    hardwareDescription: {
      overview: 'The Arithmetic Logic Unit is the combinational heart of the processor. It accepts two 8-bit binary operands, a mode select signal (arithmetic vs logical), and operation select lines (S0-S3) to compute 16 distinct boolean functions or 16 arithmetic operations with fast carry.',
      internalArchitecture: [
        'Input Multiplexers (MUX A and MUX B) selecting between ACC, general registers, and immediate constants.',
        'Bit-slice logic blocks computing bitwise propagate (P_i) and generate (G_i) functions.',
        'Lookahead Carry Generator minimizing ripple delay across all 8 bit positions.',
        'Zero-detect NOR gate evaluating whether all 8 output bits equal zero.'
      ],
      pinoutAndInterface: [
        'Inputs: A[7:0] (Operand A), B[7:0] (Operand B), S[2:0] (Operation Select), M (Mode: 0=Logic, 1=Arith), C_in (Carry In)',
        'Outputs: F[7:0] (8-bit Function Result), C_out (Carry Out), Z (Zero Flag), N (Sign Flag), V (Signed Overflow)'
      ],
      gateLevelTheory: 'At gate level, each bit position contains an adder cell with XOR gates for sum generation and AND-OR stages for lookahead carry generation. Subtraction is performed via 2s complement by inverting operand B and setting C_in = 1.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: The ALU stores computational results. Truth: The ALU is pure combinational logic and has no storage; output must be latched into a register (ACC, R0, etc.) on the clock edge.',
        'Misconception: Subtraction requires a separate physical subtractor circuit. Truth: Subtraction uses the adder with inverted B and carry-in asserted.'
      ],
      practicalImportance: 'Every numerical calculation, address displacement, pointer arithmetic, and loop counter comparison in software relies on the ALU.',
      examTips: [
        'Remember that Carry (C) indicates unsigned overflow, while Overflow (V) indicates signed two\'s complement overflow.',
        'Zero flag is computed via an 8-input NOR gate on the ALU output lines.'
      ]
    },
    simulatorInteractionNotes: 'In the CoreLab Basic and Advanced simulators, click the ALU during an ADD or SUB instruction to see active operand inputs, operation mode, and generated condition flags.'
  },

  // 2. CONTROL UNIT
  {
    id: 'comp-cu',
    componentKey: 'CONTROL_UNIT',
    name: 'Control Unit (CU)',
    badge: 'Micro-Sequencer',
    category: 'processing',
    categoryName: 'Processing Units',
    tagline: 'The orchestrator that decodes instructions and asserts precise hardware timing signals.',
    physicalPackage: 'Silicon Core FSM / Control ROM Micro-Sequencer Matrix',
    logicalVsPhysical: 'Physical IC',
    specs: [
      { label: 'Control Style', value: 'Hardwired FSM Sequencer', detail: 'Direct combinational decoding' },
      { label: 'Clock Domain', value: '1 MHz Master Oscillator', detail: 'Drives T0-T4 state counters' },
      { label: 'Control Lines', value: '16 Discrete Asserted Signals', detail: 'REG_WR, BUS_OE, MEM_RD, etc.' },
      { label: 'Instruction Set', value: '24 Orthogonal Instructions', detail: 'Harvard 8-bit architecture' }
    ],
    roleInDatapath: 'Samples the opcode byte from the Instruction Register (IR) and advances a step sequencer (T0 to T4). Asserts read, write, bus enable, and multiplexer select lines across the entire processor.',
    activePhase: 'Continuous (Orchestrates T0 through T4)',
    microOpsInvolved: [
      'T0: Assert PC_OE, MAR_WR, MEM_RD, IR_WR',
      'T1: Decode Opcode, assert Register Select',
      'T2: Assert ALU_SEL, ALU_OE',
      'T4: Assert REG_WR, BUS_OE'
    ],
    hardwareDescription: {
      overview: 'The Control Unit serves as the central nervous system of the CPU. Without the CU, the registers and ALU are dormant blocks of silicon. The CU ensures that data moves along buses without bus contention and that latches trigger only when data is electrically valid.',
      internalArchitecture: [
        'Opcode Decoder: 8-to-24 binary line decoder translating IR[7:0] into one-hot active instruction wires.',
        'T-State Ring Counter: A 5-stage Johnson counter or modulo-5 sequencer cycling through T0 (Fetch) to T4 (Write-Back).',
        'Combinational Gating Matrix: AND-OR logic generating individual hardware control wires based on (Opcode AND T_State AND Flags).',
        'Clock Generator & Sychronizer: Cleans and divides the external clock oscillator.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK (Clock), RESET, IR[7:0] (Opcode), FLAGS[Z,C,N,V] (Status condition lines)',
        'Outputs: BUS_OE, REG_WR, ALU_S[2:0], MEM_RD, MEM_WR, PC_INC, PC_LOAD, MUX_A_SEL, MUX_B_SEL'
      ],
      gateLevelTheory: 'Control signals are generated as boolean expressions of the opcode and timing state. For example: REG_WR = (T4 AND (OP_MOV OR OP_ADD OR OP_SUB OR OP_LOAD)). Tri-state enables are strictly mutual-exclusive to prevent short circuits.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: The control unit executes math. Truth: The CU only generates control signals; the ALU performs the math.',
        'Misconception: Micro-instructions are written in assembly. Truth: Micro-instructions are binary control words directly gating transistors.'
      ],
      practicalImportance: 'Understanding the Control Unit demystifies how a software binary string physically causes silicon gates to move electrons and store memory.',
      examTips: [
        'Hardwired control is faster but rigid; microprogrammed control is flexible but slower due to Control ROM access.'
      ]
    },
    simulatorInteractionNotes: 'The CU card in CoreLab displays the currently asserted hardware control lines (e.g. REG_WR, BUS_OE) and the active T-State in real time.'
  },

  // 3. STATUS FLAGS REGISTER
  {
    id: 'comp-flags',
    componentKey: 'FLAGS',
    name: 'Status Flags Register',
    badge: 'Z C N V Register',
    category: 'processing',
    categoryName: 'Processing Units',
    tagline: 'Latches condition codes from ALU results to enable conditional branching decisions.',
    physicalPackage: '4-Bit D-Type Flip-Flop Register (74LS173 Equivalent)',
    logicalVsPhysical: 'Physical IC',
    specs: [
      { label: 'Flag Bits', value: '4 Discrete Bits', detail: 'Z (Zero), C (Carry), N (Negative), V (Overflow)' },
      { label: 'Latch Control', value: 'FLAGS_WR Strobe', detail: 'Clocked on completion of ALU operations' },
      { label: 'Feedback Path', value: 'Direct to Control Unit', detail: 'Evaluated by JZ, JNZ, JC, JNC instructions' }
    ],
    roleInDatapath: 'Connected directly to ALU condition outputs. Stores the mathematical properties of the latest operation so that conditional branch instructions can evaluate program jumps.',
    activePhase: 'T2 (Latched during ALU Execute)',
    microOpsInvolved: [
      'Flags[Z] <- (ALU_OUT == 0)',
      'Flags[C] <- ALU_CARRY_OUT',
      'Flags[N] <- ALU_OUT[7]',
      'Flags[V] <- (A[7] == B[7]) && (A[7] != OUT[7])'
    ],
    hardwareDescription: {
      overview: 'The Status Flags Register (often called Program Status Word or Condition Code Register) stores 1-bit boolean flags that describe the result of the most recent ALU computation.',
      internalArchitecture: [
        'Zero Flag (Z): Driven by an 8-input NOR gate connected to ALU output bits 7 through 0. Asserted (1) when result is 0x00.',
        'Carry Flag (C): Driven by the carry-out pin of the most significant bit (bit 7) adder. Represents unsigned overflow or borrow.',
        'Negative Flag (N): Directly latches the sign bit (bit 7) of the ALU result. Asserted when bit 7 is 1 (negative in 2s complement).',
        'Overflow Flag (V): Detects signed two\'s complement overflow when two positive numbers produce a negative sum or vice versa.'
      ],
      pinoutAndInterface: [
        'Inputs: ALU_C_OUT, ALU_F[7:0], FLAGS_WR (Latch Strobe), RESET',
        'Outputs: Z, C, N, V lines routed to Control Unit branch condition logic'
      ],
      gateLevelTheory: 'Overflow is computed as V = C_in(7) XOR C_out(7). If the carry into the sign bit does not equal the carry out of the sign bit, signed overflow has occurred.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Carry (C) and Overflow (V) are the same flag. Truth: Carry is for unsigned arithmetic (out of 0-255); Overflow is for signed 2s complement (-128 to +127).',
        'Misconception: All instructions modify flags. Truth: Data movement instructions (MOV, LOAD, STORE) leave flags untouched.'
      ],
      practicalImportance: 'All high-level if-statements, while-loops, and for-loops compile into comparison instructions followed by conditional jumps that inspect these 4 bits.',
      examTips: [
        'Know the difference between C and V thoroughly; this is a favorite undergraduate exam question.'
      ]
    },
    simulatorInteractionNotes: 'Click any flag (Z, C, N, V) in CoreLab to see its mathematical definition and current binary state.'
  },

  // 4. PROGRAM COUNTER (PC)
  {
    id: 'comp-pc',
    componentKey: 'PC',
    name: 'Program Counter (PC)',
    badge: '8-Bit Synchronous Counter',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'Maintains sequential instruction execution and handles jump destinations.',
    physicalPackage: '8-Bit Synchronous Up-Counter (Dual 74LS161 Equivalent)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Register Width', value: '8-bit', detail: 'Addresses 256 bytes of Instruction ROM (0x00 to 0xFF)' },
      { label: 'Count Mode', value: 'Parallel Load / Count Up', detail: 'Synchronous counting' },
      { label: 'Reset State', value: '0x00', detail: 'CPU boot vector' },
      { label: 'Output Enable', value: 'PC_OE to Instruction Address Bus', detail: 'Tri-state buffered' }
    ],
    roleInDatapath: 'Holds the memory address of the next machine instruction to be fetched from Harvard Instruction ROM. Increments after each instruction fetch, or loads a new address during branches.',
    activePhase: 'T0 (Fetch Phase: drives address bus and increments)',
    microOpsInvolved: [
      'MAR <- PC, PC <- PC + 1 (Instruction Fetch)',
      'PC <- TargetAddr (Unconditional JMP)',
      'If (Z==1) PC <- TargetAddr (Conditional JZ)'
    ],
    hardwareDescription: {
      overview: 'The Program Counter is an 8-bit synchronous counter with parallel load capability. In normal sequential execution, it increments by 1 on every instruction fetch. When a branch or jump occurs, the parallel load line is asserted to overwrite the count with the jump address.',
      internalArchitecture: [
        'Eight master-slave D flip-flops with synchronous clocking.',
        'Parallel data load multiplexers selecting the new branch target from the bus.',
        'High-speed lookahead carry increment logic for +1 auto-incrementing.',
        'Tri-state bus drivers for isolating the address bus when inactive.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK, RESET, PC_INC (Count Enable), PC_LOAD (Parallel Load), D[7:0] (Target Address Bus)',
        'Outputs: Q[7:0] (Instruction Memory Address Bus)'
      ],
      gateLevelTheory: 'When PC_INC is HIGH and PC_LOAD is LOW, flip-flops toggle based on carry propagation from lower stages: Q_next = Q + 1. When PC_LOAD is HIGH, D inputs are latched directly on the rising clock edge.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: PC points to data in RAM. Truth: In CoreLab Harvard architecture, PC strictly addresses Instruction ROM (code space), not Data RAM.',
        'Misconception: PC is incremented after the instruction completes. Truth: PC increments during the Fetch phase (T0), before instruction execution.'
      ],
      practicalImportance: 'The Program Counter defines the "thread of execution". Changing PC changes what code runs next.',
      examTips: [
        'Remember that during instruction execution, PC already points to the NEXT instruction address.'
      ]
    },
    simulatorInteractionNotes: 'Watch the PC value increment from 0x00 to 0x01, 0x02 on each instruction fetch in the CoreLab header and datapath.'
  },

  // 5. INSTRUCTION REGISTER (IR)
  {
    id: 'comp-ir',
    componentKey: 'IR',
    name: 'Instruction Register (IR)',
    badge: '8-Bit Latch',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'Holds the active instruction opcode fetched from memory while it is being decoded.',
    physicalPackage: '8-Bit Positive-Edge Latch (74LS377 Equivalent)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Width', value: '8-bit', detail: 'Holds one byte instruction opcode and operand specifiers' },
      { label: 'Load Control', value: 'IR_WR Strobe', detail: 'Clocked strictly during T0 Fetch' },
      { label: 'Outputs', value: 'Direct to Opcode Decoder', detail: 'Feeds Control Unit logic directly' }
    ],
    roleInDatapath: 'Connected to the Instruction Memory Data Bus. Latches the fetched machine instruction during T0 so that the Control Unit has a stable opcode to decode throughout T1 to T4.',
    activePhase: 'T0 (Latched at end of Fetch)',
    microOpsInvolved: [
      'IR <- ROM[PC] (Fetch instruction byte into IR)'
    ],
    hardwareDescription: {
      overview: 'The Instruction Register isolates the CPU execution stages from memory bus fluctuations. Once the opcode is latched into IR, the Instruction ROM can be used or powered down while the instruction executes.',
      internalArchitecture: [
        'Eight D-type flip-flops with clock enable (IR_WR).',
        'Opcode extraction lines routing upper bits to the primary instruction decoder.',
        'Register field extraction lines routing lower bits (source/destination register IDs) to multiplexers.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK, RESET, IR_WR, DATA_IN[7:0] (from Instruction ROM)',
        'Outputs: IR[7:0] routed continuously to Control Unit instruction decoder'
      ],
      gateLevelTheory: 'When IR_WR is asserted, the rising clock edge transfers the 8 bits of the instruction bus into the internal D flip-flops. Throughout the remaining micro-cycles (T1-T4), IR_WR is held LOW to keep the opcode stable.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Assembly programmers can read or write IR directly. Truth: IR is an internal architectural register completely inaccessible to software instructions.'
      ],
      practicalImportance: 'IR is the bridge between software instructions stored as bytes in memory and the physical circuits that execute them.',
      examTips: [
        'IR is only written during the Fetch cycle (T0). It never changes during Decode or Execute.'
      ]
    },
    simulatorInteractionNotes: 'IR displays the current mnemonic (e.g. MOV, ADD, HALT) and hexadecimal opcode in the top Harvard subsystem box.'
  },

  // 6. ACCUMULATOR (ACC)
  {
    id: 'comp-acc',
    componentKey: 'ACC',
    name: 'Accumulator (ACC)',
    badge: 'Primary Working Register',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'The primary 8-bit working register directly coupled to ALU arithmetic operations.',
    physicalPackage: '8-Bit Dual-Port Register (IC 74LS377 Equivalent)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Width', value: '8-bit', detail: 'Stores 0 to 255 unsigned, or -128 to +127 signed' },
      { label: 'Coupling', value: 'Dedicated ALU Input A', detail: 'Direct low-latency datapath' },
      { label: 'Bus Access', value: 'Central Data Bus', detail: 'Bidirectional via tri-state buffers' }
    ],
    roleInDatapath: 'Acts as the default implicit source operand and destination accumulator for arithmetic operations in single-operand and classical accumulator architectures.',
    activePhase: 'T2 (ALU Input) & T4 (Write-Back)',
    microOpsInvolved: [
      'ALU_OUT <- ACC + Reg',
      'ACC <- Bus (Write-Back)'
    ],
    hardwareDescription: {
      overview: 'The Accumulator is historically the most important register in processor design. In accumulator-based ISAs, one operand is always assumed to reside in ACC, reducing instruction length since the destination register does not need to be explicitly encoded in the opcode.',
      internalArchitecture: [
        'Eight high-speed D-type flip-flops.',
        'Dedicated output bus feeding ALU Input A multiplexer.',
        'Tri-state driver for placing ACC contents onto the central internal data bus.',
        'Clock enable logic gated by ACC_WR signal.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK, RESET, ACC_WR, BUS_IN[7:0]',
        'Outputs: ACC_OUT[7:0] (to ALU MUX A), BUS_OUT[7:0] (to Central Bus via ACC_OE)'
      ],
      gateLevelTheory: 'Data on the central data bus is captured on the positive clock transition when ACC_WR is asserted HIGH.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Modern CPUs only have one accumulator. Truth: General register processors treat R0-R3 as multiple general accumulators.'
      ],
      practicalImportance: 'Studying the Accumulator illuminates how early processors (like the MOS 6502 and Intel 8080) minimized transistor count.',
      examTips: [
        'In accumulator architectures, instructions like ADD R1 implicitly mean ACC = ACC + R1.'
      ]
    },
    simulatorInteractionNotes: 'ACC is visible in the Register File column of the datapath and updates dynamically during execution.'
  },

  // 7. GENERAL-PURPOSE REGISTERS (R0–R3)
  {
    id: 'comp-reg-file',
    componentKey: 'R0',
    name: 'General-Purpose Register File (R0–R3)',
    badge: '4 × 8-Bit Multiport File',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'Fast on-chip storage for temporary variables, loop counters, and arithmetic operands.',
    physicalPackage: 'Multiport Register File (IC 74LS670 / IC 74LS377 Bank)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Capacity', value: '4 Registers × 8-Bit', detail: 'Registers R0, R1, R2, R3' },
      { label: 'Read Ports', value: '2 Independent Ports', detail: 'Simultaneous read for dual ALU operands' },
      { label: 'Write Port', value: '1 Synchronous Port', detail: 'Latches result in T4 Write-Back' },
      { label: 'Access Latency', value: '< 1 Clock Cycle', detail: 'Immediate combinational read' }
    ],
    roleInDatapath: 'Holds variables currently being computed by the program. Feeds operands to MUX A and MUX B during T2 Execute, and receives updated results from the central bus during T4 Write-Back.',
    activePhase: 'T1 (Read) & T4 (Write-Back)',
    microOpsInvolved: [
      'Bus <- R0 (Register Output Enable)',
      'R1 <- Bus (Register Latch)',
      'ALU_OUT <- R0 + R1'
    ],
    hardwareDescription: {
      overview: 'The register file is the top of the computer memory hierarchy. It provides the highest-speed data access possible because registers reside directly on the CPU silicon die next to the ALU.',
      internalArchitecture: [
        'Four banks of 8 D flip-flops (32 bits of on-chip storage total).',
        '2-to-4 write address decoder for selecting destination register (REG_WR).',
        'Dual 4-to-1 read multiplexers allowing simultaneous reading of two independent registers in the same cycle.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK, RESET, WRITE_REG_ADDR[1:0], READ_A_ADDR[1:0], READ_B_ADDR[1:0], REG_WR, DATA_IN[7:0]',
        'Outputs: DATA_OUT_A[7:0], DATA_OUT_B[7:0]'
      ],
      gateLevelTheory: 'Dual read ports enable RISC-style instructions (like ADD R0, R1, R2) to fetch two register operands simultaneously in a single clock phase without bus contention.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Register file is part of RAM. Truth: Registers are on-die flip-flops with single-cycle parallel access; RAM is external memory accessed via address/data buses.'
      ],
      practicalImportance: 'Efficient register allocation by compilers is the single most important factor in optimizing software execution speed.',
      examTips: [
        'Register access is orders of magnitude faster than RAM access (0.5 ns vs 50 ns).'
      ]
    },
    simulatorInteractionNotes: 'The registers card allows viewing R0-R3 in decimal, hexadecimal, and raw 8-bit binary.'
  },

  // 8. MEMORY ADDRESS REGISTER (MAR)
  {
    id: 'comp-mar',
    componentKey: 'MAR',
    name: 'Memory Address Register (MAR)',
    badge: '8-Bit Address Buffer',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'Holds the memory address being accessed during RAM read or write operations.',
    physicalPackage: '8-Bit Tri-State Address Latch (74LS374 Equivalent)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Width', value: '8-bit Address', detail: 'Addresses physical locations 0x00 to 0xFF (256 bytes)' },
      { label: 'Bus Connected', value: 'Physical Address Bus', detail: 'Direct connection to SRAM address pins A0-A7' },
      { label: 'Load Strobe', value: 'MAR_WR Signal', detail: 'Latches address from central bus' }
    ],
    roleInDatapath: 'Positioned at the boundary between the CPU core and the Data RAM subsystem. Holds the target memory address stable while RAM performs read or write access.',
    activePhase: 'T1 / T2 (Address Setup Phase)',
    microOpsInvolved: [
      'MAR <- OperandAddress (Setup target RAM address)',
      'RAM Address Pins <- MAR[7:0]'
    ],
    hardwareDescription: {
      overview: 'Because internal CPU buses transition rapidly, external memory chips require the address pins to remain completely stable throughout the memory access cycle. The MAR acts as an electrical barrier that holds the memory address fixed.',
      internalArchitecture: [
        'Eight edge-triggered D flip-flops with high-current bus output drivers.',
        'Clock enable gating logic driven by the MAR_WR control wire.',
        'Direct physical connection to SRAM address lines A0 through A7.'
      ],
      pinoutAndInterface: [
        'Inputs: CLK, RESET, MAR_WR, BUS_IN[7:0]',
        'Outputs: ADDR_OUT[7:0] routed directly to Data RAM address inputs'
      ],
      gateLevelTheory: 'When MAR_WR is asserted, the target address on the internal bus is latched into MAR on the clock edge. Even if the internal bus changes in subsequent cycles, the RAM address pins remain stable.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: MAR stores the data being read from RAM. Truth: MAR stores ONLY the ADDRESS of the memory location; MDR stores the data.'
      ],
      practicalImportance: 'Every memory load, store, array indexing, and pointer dereference passes its target address through the MAR.',
      examTips: [
        'Remember: MAR = Address (Where), MDR = Data (What).'
      ]
    },
    simulatorInteractionNotes: 'Look at the Memory Subsystem box: MAR shows the active hex address (e.g. 0x20) and highlights the corresponding cell in Data RAM.'
  },

  // 9. MEMORY DATA REGISTER (MDR)
  {
    id: 'comp-mdr',
    componentKey: 'MDR',
    name: 'Memory Data Register (MDR)',
    badge: '8-Bit Bidirectional Buffer',
    category: 'registers',
    categoryName: 'CPU Registers',
    tagline: 'Buffers data being transferred into or out of Data RAM.',
    physicalPackage: '8-Bit Bidirectional Transceiver / Latch (74LS645 / 74LS374)',
    logicalVsPhysical: 'Logical Register',
    specs: [
      { label: 'Width', value: '8-bit Data', detail: 'Transfers 1 byte of memory data' },
      { label: 'Data Flow', value: 'Bidirectional', detail: 'Read: RAM -> MDR -> CPU; Write: CPU -> MDR -> RAM' },
      { label: 'Control Lines', value: 'MDR_WR, MDR_OE', detail: 'Independent CPU and Memory bus strobes' }
    ],
    roleInDatapath: 'Acts as the data gateway between the CPU internal bus and the external Data RAM data bus. Holds incoming read data or outgoing write data.',
    activePhase: 'T3 (Memory Read/Write Phase)',
    microOpsInvolved: [
      'MDR <- RAM[MAR] (Memory Read)',
      'RAM[MAR] <- MDR (Memory Write)',
      'Reg <- MDR (Write-Back to Register)'
    ],
    hardwareDescription: {
      overview: 'The Memory Data Register (also called Memory Buffer Register or MBR) compensates for the speed discrepancy between fast CPU registers and slower memory subsystems. It holds data safely until the receiving unit is ready to latch it.',
      internalArchitecture: [
        'Eight bidirectional latch cells with back-to-back tri-state drivers.',
        'Direction control signal (DIR) determining whether data flows into or out of the CPU.',
        'Output enable lines isolating the CPU central bus from external memory bus capacitance.'
      ],
      pinoutAndInterface: [
        'Inputs/Outputs: CPU_BUS[7:0] (Internal central bus), RAM_DATA[7:0] (External memory bus)',
        'Control: CLK, RESET, MDR_WR, MDR_OE, MEM_RD, MEM_WR'
      ],
      gateLevelTheory: 'During a memory read: MEM_RD causes RAM to drive RAM_DATA; MDR latches RAM_DATA on clock edge; then MDR_OE puts MDR contents onto CPU central bus.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Data can move directly from RAM into the ALU without passing through MDR. Truth: In bus-based architectures, all RAM data must be buffered through MDR.'
      ],
      practicalImportance: 'MDR is the data staging post for all LOAD and STORE assembly instructions.',
      examTips: [
        'MDR is bidirectional: it handles both incoming read data and outgoing write data.'
      ]
    },
    simulatorInteractionNotes: 'MDR displays the exact byte value transferred to or from Data RAM during memory instructions.'
  },

  // 10. MAIN DATA RAM
  {
    id: 'comp-ram',
    componentKey: 'RAM',
    name: 'Main Data RAM (256-Byte SRAM)',
    badge: 'IC 6116 SRAM Architecture',
    category: 'memory',
    categoryName: 'Memory Subsystems',
    tagline: 'Static random-access memory providing byte-addressable read/write storage.',
    physicalPackage: '24-Pin DIP Static RAM (IC 6116 2K×8 Architecture configured as 256×8)',
    logicalVsPhysical: 'Physical IC',
    specs: [
      { label: 'Physical Capacity', value: '256 Bytes (0x00 to 0xFF)', detail: 'Strictly 256 physical bytes' },
      { label: 'Technology', value: '6-Transistor (6T) CMOS SRAM Cell', detail: 'Static, no refresh needed' },
      { label: 'Organization', value: '256 × 8-bit Words', detail: 'Byte-addressable memory' },
      { label: 'Access Time', value: '1 Clock Cycle (Synchronous)', detail: 'Fast on-chip SRAM model' }
    ],
    roleInDatapath: 'Stores program variables, arrays, lookup tables, and runtime buffers. Separate from Instruction Memory (Harvard architecture).',
    activePhase: 'T3 (Memory Read or Memory Write)',
    microOpsInvolved: [
      'MDR <- RAM[MAR] (LOAD)',
      'RAM[MAR] <- MDR (STORE)'
    ],
    hardwareDescription: {
      overview: 'The CoreLab Data RAM simulates a physical 256-byte static random-access memory (SRAM). Unlike dynamic RAM (DRAM), SRAM uses bistable cross-coupled inverters to store bits indefinitely without requiring periodic electrical refresh cycles.',
      internalArchitecture: [
        'Memory Cell Matrix: 16 rows × 16 columns of 8-bit 6T SRAM cells (256 bytes total).',
        'Row & Column Address Decoders: 8-bit MAR input is split into row and column select lines.',
        'Sense Amplifiers: High-speed differential amplifiers detecting weak voltage drops on bit lines during reads.',
        'Write Drivers: High-drive CMOS transistors overpowering the cross-coupled inverters during writes.'
      ],
      pinoutAndInterface: [
        'Address Pins: A0 through A7 (8-bit address from MAR)',
        'Data Pins: D0 through D7 (Bidirectional 8-bit data bus connected to MDR)',
        'Control: CS (Chip Select, active LOW), WE (Write Enable, active LOW), OE (Output Enable, active LOW)'
      ],
      gateLevelTheory: 'Each SRAM bit cell consists of two cross-coupled CMOS inverters with two NMOS access pass transistors. When Word Line (WL) goes HIGH, access transistors connect cell storage nodes to complementary Bit Lines (BL and BL_bar).'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: RAM capacity in CoreLab is 2KB or 64KB. Truth: The CoreLab Harvard educational processor has strictly 256 physical bytes (0x00 to 0xFF) of Data RAM.',
        'Misconception: Instructions and variables share the same RAM in CoreLab. Truth: CoreLab uses a Harvard architecture: code is in Instruction ROM, variables are in Data RAM.'
      ],
      practicalImportance: 'SRAM is the fastest semiconductor memory technology available and forms the basis of all modern CPU L1 and L2 caches.',
      examTips: [
        'Know the difference between SRAM (6 transistors, fast, expensive, no refresh) and DRAM (1 transistor + 1 capacitor, dense, cheap, needs refresh).'
      ]
    },
    simulatorInteractionNotes: 'Click the Data RAM tab in CoreLab to inspect all 256 memory locations in hexadecimal or decimal with real-time updates.'
  },

  // 11. INSTRUCTION MEMORY (ROM)
  {
    id: 'comp-rom',
    componentKey: 'INSTRUCTION_MEMORY',
    name: 'Instruction Memory (Harvard ROM)',
    badge: 'IC 2716 EPROM Class',
    category: 'memory',
    categoryName: 'Memory Subsystems',
    tagline: 'Dedicated program memory storing executable machine code instructions.',
    physicalPackage: '24-Pin Windowed Ceramic DIP EPROM (IC 2716 Equivalent)',
    logicalVsPhysical: 'Physical IC',
    specs: [
      { label: 'Capacity', value: '256 Bytes (0x00 to 0xFF)', detail: 'Addresses 256 instructions' },
      { label: 'Access Type', value: 'Read-Only Memory (ROM)', detail: 'Non-volatile program storage' },
      { label: 'Addressing', value: 'Directly driven by PC', detail: 'Separate address bus from RAM' },
      { label: 'Data Bus', value: 'Dedicated Instruction Bus to IR', detail: 'Harvard architecture separation' }
    ],
    roleInDatapath: 'Stores assembled machine code instructions. On every clock tick of T0 (Fetch), it outputs the instruction byte at address PC directly onto the instruction bus into the Instruction Register.',
    activePhase: 'T0 (Instruction Fetch)',
    microOpsInvolved: [
      'IR <- ROM[PC] (Fetch instruction opcode)'
    ],
    hardwareDescription: {
      overview: 'In Harvard architecture, program instructions reside in a completely independent memory space with its own dedicated address and data buses. This allows simultaneous instruction fetching and data RAM access without structural bus contention.',
      internalArchitecture: [
        'Non-volatile floating-gate or masked diode transistor array.',
        'High-speed address decoder driven by the Program Counter.',
        'Output buffers feeding the dedicated instruction data bus.'
      ],
      pinoutAndInterface: [
        'Address Inputs: PC[7:0] (from Program Counter)',
        'Data Outputs: INSTR[7:0] (to Instruction Register)',
        'Control: ROM_OE (Output Enable), CE (Chip Enable)'
      ],
      gateLevelTheory: 'In masked ROM, memory cells are programmed during semiconductor fabrication by connecting or omitting metal layer connections between row wordlines and column bitlines.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: A program can write new instructions to Instruction Memory during execution. Truth: Instruction Memory is read-only (ROM); self-modifying code is prohibited in strict Harvard architecture.'
      ],
      practicalImportance: 'Microcontrollers (like Microchip PIC, Atmel AVR / Arduino) use this exact Harvard ROM + SRAM design for high reliability in embedded systems.',
      examTips: [
        'Harvard architecture separates instruction memory and data memory; Von Neumann architecture unifies them.'
      ]
    },
    simulatorInteractionNotes: 'The Program Instructions list in CoreLab displays the assembled contents of Instruction Memory with current PC highlight.'
  },

  // 12. 8-BIT CENTRAL INTERNAL DATA BUS
  {
    id: 'comp-bus',
    componentKey: 'INTERNAL_BUS',
    name: '8-Bit Central Internal Data Bus',
    badge: 'Central Interconnect',
    category: 'datapath',
    categoryName: 'Datapath & Buses',
    tagline: 'The shared high-speed highway transferring binary words between all CPU components.',
    physicalPackage: '8 Parallel Copper Traces on CPU Silicon Die with Tri-State Drivers',
    logicalVsPhysical: 'Bus Network',
    specs: [
      { label: 'Width', value: '8 Parallel Lines (D0-D7)', detail: 'Transfers 1 byte per clock pulse' },
      { label: 'Drive Mechanism', value: 'Tri-State Logic (High, Low, High-Z)', detail: 'Prevents electrical bus fighting' },
      { label: 'Max Throughput', value: '1 Byte / Cycle', detail: '8 Mbps at 1 MHz clock' },
      { label: 'Connected Units', value: 'ALU, Registers, MDR, ACC', detail: 'All on-chip functional units' }
    ],
    roleInDatapath: 'The common backbone of the CPU datapath. At any given instant, exactly one component is granted output permission (BUS_OE) to drive data onto the bus, while one or more components latch data from it.',
    activePhase: 'Continuous (Active during all data transfers)',
    microOpsInvolved: [
      'Bus <- SourceReg (Drive bus with source value)',
      'DestReg <- Bus (Latch bus value into destination)'
    ],
    hardwareDescription: {
      overview: 'Without a shared bus, connecting every component to every other component would require O(N^2) wires, creating an impossible wiring bottleneck on chip silicon. A shared bus reduces connections to O(N) by multiplexing a single 8-wire highway.',
      internalArchitecture: [
        'Eight parallel metal traces running horizontally across the processor datapath.',
        'Tri-state buffers (High-Z state) at each component output.',
        'Bus arbitration/gating logic inside the Control Unit ensuring only one tri-state driver is active at any time.',
        'Pull-up / pull-down bus termination resistors to avoid floating logic levels.'
      ],
      pinoutAndInterface: [
        'Bus Lines: DATA[7:0] connecting R0-R3, ACC, ALU_OUT, MDR, and Immediate operand latch'
      ],
      gateLevelTheory: 'Tri-state buffers have three operating states: Logic 0 (connected to ground), Logic 1 (connected to Vcc), and High-Impedance (High-Z, effectively disconnected from the circuit). If two drivers output opposing logic levels simultaneously, a damaging short circuit (bus contention) occurs.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Multiple components can place data onto the bus at the same time. Truth: Absolutely never! Only ONE component can drive the bus per clock cycle; violating this causes electrical shorts.',
        'Misconception: The bus stores data. Truth: The bus is merely copper wiring; it has no storage capacitance.'
      ],
      practicalImportance: 'Bus multiplexing and bus arbitration are foundational concepts in computer engineering, seen in PCIe, USB, and AMBA SoC buses.',
      examTips: [
        'Explain why tri-state buffers are essential for shared computer buses (they provide the High-Z disconnect state).'
      ]
    },
    simulatorInteractionNotes: 'The central bus in the CoreLab datapath illuminates with active data values and flow arrows during execution.'
  },

  // 13. MEMORY ADDRESS BUS
  {
    id: 'comp-addr-bus',
    componentKey: 'ADDRESS_BUS',
    name: 'Memory Address Bus',
    badge: 'Unidirectional Bus',
    category: 'datapath',
    categoryName: 'Datapath & Buses',
    tagline: 'Carries memory address coordinates from MAR to the Data RAM address decoder.',
    physicalPackage: '8 Dedicated Address Lines (A0-A7) connecting CPU to RAM',
    logicalVsPhysical: 'Bus Network',
    specs: [
      { label: 'Direction', value: 'Strictly Unidirectional', detail: 'CPU -> RAM only' },
      { label: 'Addressing Space', value: '256 Locations (2^8)', detail: '0x00 to 0xFF' },
      { label: 'Source', value: 'MAR (Memory Address Register)', detail: 'Stable address driver' }
    ],
    roleInDatapath: 'Routes the 8-bit memory address from the MAR to the RAM address decoder to select which of the 256 RAM cells is accessed.',
    activePhase: 'T3 (Memory Read/Write Phase)',
    microOpsInvolved: [
      'RAM Address Inputs <- MAR[7:0]'
    ],
    hardwareDescription: {
      overview: 'The Address Bus is unidirectional: the CPU generates addresses; memory devices only listen. In CoreLab, an 8-bit address bus allows addressing 2^8 = 256 distinct memory bytes.',
      internalArchitecture: [
        'Eight high-drive buffer lines designed to drive capacitive pin loads of external memory chips.',
        'Feeds the 8-to-256 address decoder of the Data RAM.'
      ],
      pinoutAndInterface: [
        'Lines: A0, A1, A2, A3, A4, A5, A6, A7'
      ],
      gateLevelTheory: 'The width of the address bus determines the maximum physical memory capacity of a computer system: Max Memory = 2^(Address Bus Width) × Word Size.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Address bus carries numerical calculation results. Truth: The address bus carries ONLY memory location coordinates.'
      ],
      practicalImportance: 'Understanding the formula Capacity = 2^N bytes explains why 32-bit systems were limited to 4 GB and why 64-bit architectures are universal today.',
      examTips: [
        'Formula: Address lines k = log2(Memory Capacity in bytes).'
      ]
    },
    simulatorInteractionNotes: 'The amber Address Bus connects MAR to Data RAM in the memory subsystem diagram.'
  },

  // 14. MEMORY DATA BUS
  {
    id: 'comp-data-bus',
    componentKey: 'DATA_BUS',
    name: 'Memory Data Bus',
    badge: 'Bidirectional Bus',
    category: 'datapath',
    categoryName: 'Datapath & Buses',
    tagline: 'Carries raw data bytes bidirectionally between MDR and Data RAM.',
    physicalPackage: '8 Bidirectional Data Lines (D0-D7) connecting CPU to RAM',
    logicalVsPhysical: 'Bus Network',
    specs: [
      { label: 'Direction', value: 'Bidirectional (Read & Write)', detail: 'Controlled by MEM_RD and MEM_WR' },
      { label: 'Word Width', value: '8-bit (1 Byte)', detail: 'Transfers 1 byte per memory cycle' },
      { label: 'Endpoints', value: 'MDR <-> Data RAM', detail: 'External memory interface' }
    ],
    roleInDatapath: 'Transfers read data from RAM into MDR during LOAD instructions, or writes data from MDR into RAM during STORE instructions.',
    activePhase: 'T3 (Memory Read/Write Phase)',
    microOpsInvolved: [
      'MDR <- RAM_DATA_BUS (Read)',
      'RAM_DATA_BUS <- MDR (Write)'
    ],
    hardwareDescription: {
      overview: 'The Memory Data Bus is bidirectional: data flows from memory to CPU during reads, and from CPU to memory during writes. The memory control signals MEM_RD and MEM_WR dictate bus transceiver direction.',
      internalArchitecture: [
        'Eight bidirectional tri-state lines connecting the MDR transceiver to RAM I/O pins.',
        'Direction control controlled by MEM_RD/MEM_WR strobes.'
      ],
      pinoutAndInterface: [
        'Lines: D0 through D7'
      ],
      gateLevelTheory: 'During a read, RAM drives the data bus while MDR is in receive mode. During a write, MDR drives the data bus while RAM is in write latch mode.'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: Address bus and data bus are the same thing. Truth: Address bus specifies the location; Data bus carries the content.'
      ],
      practicalImportance: 'Memory bus width determines memory bandwidth: a 64-bit bus transfers 8 bytes per cycle compared to 1 byte on an 8-bit bus.',
      examTips: [
        'Address bus is UNIDIRECTIONAL; Data bus is BIDIRECTIONAL.'
      ]
    },
    simulatorInteractionNotes: 'The teal Data Bus animates with active bytes transferring between MDR and Data RAM.'
  },

  // 15. INPUT MULTIPLEXERS (MUX A & MUX B)
  {
    id: 'comp-muxes',
    componentKey: 'ALU',
    name: 'ALU Input Multiplexers (MUX A / MUX B)',
    badge: 'Datapath Selectors',
    category: 'datapath',
    categoryName: 'Datapath & Buses',
    tagline: 'Directs selected register or immediate values to the ALU operand ports.',
    physicalPackage: 'Dual 4-to-1 Multiplexers (74LS153 Equivalent)',
    logicalVsPhysical: 'Subsystem Block',
    specs: [
      { label: 'Type', value: 'Dual 8-bit 4-to-1 Multiplexers', detail: 'MUX A for Operand 1, MUX B for Operand 2' },
      { label: 'Inputs to MUX A', value: 'ACC, R0, R1, Central Bus', detail: 'Selects primary operand' },
      { label: 'Inputs to MUX B', value: 'R0, R1, R2, Immediate Constant', detail: 'Selects secondary operand' },
      { label: 'Control', value: 'MUX_A_SEL, MUX_B_SEL from CU', detail: 'Decoded from instruction register' }
    ],
    roleInDatapath: 'Positioned immediately above the ALU inputs. Routes the appropriate operand sources to ALU Input A and Input B without requiring extra bus cycles.',
    activePhase: 'T2 (ALU Setup Phase)',
    microOpsInvolved: [
      'ALU_IN_A <- MUX_A(R0)',
      'ALU_IN_B <- MUX_B(Immediate)'
    ],
    hardwareDescription: {
      overview: 'Multiplexers are digital switches that select one of many analog or digital input signals and forward the selected input into a single line. In the CPU datapath, MUX A and MUX B allow the ALU to perform operations between any combination of registers and immediate values.',
      internalArchitecture: [
        'Parallel AND-OR selector trees for each of the 8 bit positions.',
        'Binary select inputs (S0, S1) decoded from the Control Unit.',
        'High-speed propagation minimizing setup delay into the ALU.'
      ],
      pinoutAndInterface: [
        'Inputs: Channels 00, 01, 10, 11 (each 8 bits wide); Select lines S1, S0',
        'Outputs: Y[7:0] routed directly to ALU operand port'
      ],
      gateLevelTheory: 'For each bit i: Y_i = (In0_i AND ~S1 AND ~S0) OR (In1_i AND ~S1 AND S0) OR (In2_i AND S1 AND ~S0) OR (In3_i AND S1 AND S0).'
    },
    pedagogicalInsights: {
      commonMisconceptions: [
        'Misconception: MUXes store the operand values. Truth: Multiplexers are pure combinational logic steering circuits; they have no clock or storage.'
      ],
      practicalImportance: 'Datapath multiplexers are what make a processor general-purpose, allowing the same ALU to add any two variables on demand.',
      examTips: [
        'A 4-to-1 multiplexer requires 2 binary select lines (2^2 = 4).'
      ]
    },
    simulatorInteractionNotes: 'MUX A and MUX B appear as trapezoids above the ALU V-shape in the CoreLab datapath.'
  }
];

export function getAllExplorerComponents(): ComponentExplorerItem[] {
  return COMPONENT_EXPLORER_ITEMS;
}

export function getExplorerComponentById(id: string): ComponentExplorerItem | undefined {
  return COMPONENT_EXPLORER_ITEMS.find((c) => c.id === id || c.componentKey === id);
}

export function getExplorerComponentsByCategory(category: ComponentCategory): ComponentExplorerItem[] {
  return COMPONENT_EXPLORER_ITEMS.filter((c) => c.category === category);
}
