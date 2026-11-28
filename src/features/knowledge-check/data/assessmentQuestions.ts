import type { AssessmentQuestion, AssessmentTopic, TopicMetadata, DifficultyLevel } from '../types/assessment.types';

export const TOPICS_METADATA: Record<AssessmentTopic, TopicMetadata> = {
  fundamentals: {
    id: 'fundamentals',
    title: 'Computer Fundamentals & System Buses',
    subtitle: 'Architecture vs Organisation, Functional Units, System Buses, Clock & Performance',
    description: 'Core principles of digital computers, system interconnects, and CPU execution time formulas.',
    relatedModuleNumber: 1
  },
  arithmetic: {
    id: 'arithmetic',
    title: 'Number Systems, Arithmetic & Flags',
    subtitle: 'Radix Conversion, Two\'s Complement, ALU Math, Condition Flags (Z, C, N, V)',
    description: 'Binary arithmetic, logic gate operations, signed integer limits, and arithmetic status flag generation.',
    relatedModuleNumber: 2
  },
  datapath: {
    id: 'datapath',
    title: 'CPU Datapath & Register Transfers',
    subtitle: 'Register File, Single-Bus Microarchitecture, RTL Notation, MAR & MDR',
    description: 'Internal CPU organization, tri-state bus gating, register latches, and clock-synchronized data transfers.',
    relatedModuleNumber: 3
  },
  assembly: {
    id: 'assembly',
    title: 'Machine Instructions & Assembly Language',
    subtitle: 'Instruction Encoding, Addressing Modes, Branching, Assembly Program Tracing',
    description: 'Machine bytecodes, immediate vs indirect addressing, subroutine sequencing, and assembly logic tracing.',
    relatedModuleNumber: 4
  },
  memory: {
    id: 'memory',
    title: 'Memory Hierarchy, Cache & I/O Subsystems',
    subtitle: 'SRAM vs DRAM, Cache Geometry & AMAT, Replacement Policies, Interrupts & DMA',
    description: 'Hierarchical storage, direct/associative cache address decoding, interrupt processing, and direct memory access.',
    relatedModuleNumber: 5
  },
  pipelining: {
    id: 'pipelining',
    title: 'Instruction Execution & RISC Pipelining',
    subtitle: 'T-States & RTL, 5-Stage RISC Pipeline, Hazards, Forwarding, Branch Prediction',
    description: 'Micro-sequencing, clock timing, structural/data/control hazards, pipeline forwarding paths, and speedup limits.',
    relatedModuleNumber: 6
  }
};

export const ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  // =========================================================================
  // TOPIC 1: FUNDAMENTALS (Module 01)
  // =========================================================================
  {
    id: 'q-fund-01',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What is the primary operational distinction between Computer Architecture and Computer Organisation?',
    options: [
      'Architecture refers solely to software applications; Organisation refers exclusively to physical silicon chips.',
      'Architecture describes attributes visible to the programmer (e.g. ISA, data types); Organisation describes internal hardware realizations (e.g. clock signals, bus interfaces).',
      'Architecture defines CPU clock speed; Organisation defines the operating system kernel.',
      'There is no distinction; both terms are completely synonymous in modern computer engineering.'
    ],
    correctAnswerIndex: 1,
    explanation: 'As defined by Stallings and Patterson & Hennessy, Computer Architecture encompasses programmer-visible attributes such as instruction set architecture (ISA), addressing modes, and register visibility. Computer Organisation refers to operational units and interconnections that realize the architectural specifications (e.g. control signals, bus widths, memory technology).',
    pedagogicalNote: 'Key distinction from Module 01, Lesson 2.'
  },
  {
    id: 'q-fund-02',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'Why does the Harvard architecture eliminate the "Von Neumann bottleneck" during instruction execution?',
    options: [
      'It completely removes the need for a Central Processing Unit by using smart memory cells.',
      'It doubles the CPU clock frequency using an internal phase-locked loop (PLL).',
      'It uses two separate physical memories and buses for instructions and data, allowing instruction fetch and data access to happen simultaneously.',
      'It stores all instructions inside the ALU logic registers instead of memory.'
    ],
    correctAnswerIndex: 2,
    explanation: 'The Von Neumann bottleneck occurs because a single shared system bus must be time-multiplexed between instruction fetching and operand read/write. The Harvard architecture uses physically isolated memory spaces and separate buses for code (ROM) and data (RAM), allowing concurrent memory accesses.',
    pedagogicalNote: 'CoreLab uses a Harvard architecture: Program ROM is separated from 256-byte Data RAM.'
  },
  {
    id: 'q-fund-03',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Intermediate',
    type: 'scenario',
    question: 'A processor executes a workload of 2,000,000 instructions on a CPU running at a clock frequency of 500 MHz (clock cycle time T = 2 ns). If the average Cycles Per Instruction (CPI) of the workload is 2.5, what is the total CPU execution time?',
    options: [
      '1.0 millisecond',
      '2.5 milliseconds',
      '5.0 milliseconds',
      '10.0 milliseconds'
    ],
    correctAnswerIndex: 3,
    explanation: 'Using the fundamental CPU Performance Equation: CPU Time = Instruction Count (I) × CPI × Clock Cycle Time (T). Here: CPU Time = 2,000,000 × 2.5 × (2 × 10⁻⁹ s) = 5,000,000 × 2 × 10⁻⁹ s = 0.010 s = 10.0 ms.',
    pedagogicalNote: 'Standard CPU Performance Equation covered in Module 01, Lesson 7.'
  },
  {
    id: 'q-fund-04',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Intermediate',
    type: 'instruction_tracing',
    question: 'During an instruction fetch on a system bus, which bus line carries the address generated by the Program Counter, and which bus line transfers the fetched opcode byte back into the CPU?',
    options: [
      'The Address Bus carries the address from PC to memory; the Data Bus carries the opcode byte from memory into MDR/IR.',
      'The Control Bus carries the address; the Address Bus carries the opcode byte.',
      'The Data Bus carries both address and opcode simultaneously in a single clock cycle without multiplexing.',
      'The Power Rail transfers the address; the Clock line returns the opcode byte.'
    ],
    correctAnswerIndex: 0,
    explanation: 'The Address Bus is unidirectional (from CPU to memory/IO) and carries the target memory location held in MAR (loaded from PC). The Data Bus is bidirectional and transfers the 8-bit data word or opcode from memory into the MDR, which then latches into the Instruction Register (IR).',
    pedagogicalNote: 'Bus interconnection model from Module 01, Lesson 6.'
  },
  {
    id: 'q-fund-05',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Advanced',
    type: 'scenario',
    question: 'An engineering team is evaluating two CPU architectures for an embedded controller:\n• CPU A: Clock rate = 1.0 GHz, Average CPI = 2.0\n• CPU B: Clock rate = 1.5 GHz, Average CPI = 3.5\nFor the exact same compiled program of 10⁶ instructions, which CPU finishes faster and by how much?',
    options: [
      'Both CPUs take exactly the same amount of time because the instruction count is identical.',
      'CPU B is faster because its clock speed of 1.5 GHz is 50% higher than CPU A.',
      'CPU A is faster, taking 2.0 ms compared to CPU B\\\'s 2.33 ms.',
      'CPU B is faster, taking 1.5 ms compared to CPU A\\\'s 3.0 ms.'
    ],
    correctAnswerIndex: 2,
    explanation: 'Time(A) = 10⁶ × 2.0 / (1.0 × 10⁹ Hz) = 2.0 × 10⁻³ s = 2.0 ms. Time(B) = 10⁶ × 3.5 / (1.5 × 10⁹ Hz) = 2.333 × 10⁻³ s = 2.33 ms. Even though CPU B has a higher clock frequency, its higher CPI causes it to execute slower overall.',
    pedagogicalNote: 'Demonstrates the fallacy of relying solely on clock frequency (the "Megahertz Myth").'
  },
  {
    id: 'q-fund-06',
    topic: 'fundamentals',
    topicLabel: 'Computer Fundamentals',
    difficulty: 'Advanced',
    type: 'mcq',
    question: 'In a synchronous central bus interconnect, what is the electrical purpose of high-impedance state (Hi-Z / Tri-State) output buffers on CPU registers?',
    options: [
      'To step up the supply voltage from 3.3V to 12V for high-speed transmission.',
      'To electrically disconnect unselected registers from the shared bus lines so multiple outputs do not cause electrical bus contention or short circuits.',
      'To invert binary data bits when transferring signed numbers.',
      'To clear the contents of all general-purpose registers to zero on every clock tick.'
    ],
    correctAnswerIndex: 1,
    explanation: 'In a single-bus datapath, all register outputs are tied to the same shared physical wires. If multiple registers drive the bus simultaneously, signal contention occurs, causing invalid voltages and potential physical damage. Tri-state buffers place unselected registers into high impedance (Hi-Z), ensuring only the enabled register (BUS_OE) drives the bus.',
    pedagogicalNote: 'Covered in Module 01, Lesson 6 and Module 03, Lesson 6.'
  },

  // =========================================================================
  // TOPIC 2: ARITHMETIC & FLAGS (Module 02)
  // =========================================================================
  {
    id: 'q-arith-01',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What is the 8-bit Two\'s Complement representation of decimal integer -18?',
    options: [
      '1110 1110₂ (0xEE)',
      '0001 0010₂ (0x12)',
      '1110 1101₂ (0xED)',
      '1001 0010₂ (0x92)'
    ],
    correctAnswerIndex: 0,
    explanation: '+18 in 8-bit binary is 0001 0010₂. To find Two\'s Complement: Invert all bits (One\'s Complement) → 1110 1101₂. Add 1 → 1110 1110₂ (0xEE in hexadecimal).',
    pedagogicalNote: 'Foundations of signed computer arithmetic from Module 02, Lesson 5.'
  },
  {
    id: 'q-arith-02',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What mathematical condition causes the Zero Flag (Z) to be set to 1 in the CoreLab CPU?',
    options: [
      'The carry out of bit 7 is zero.',
      'The Program Counter overflows beyond 255.',
      'A division by zero interrupt is triggered.',
      'The result of an ALU operation or register update equals exactly 0x00.'
    ],
    correctAnswerIndex: 3,
    explanation: 'The Zero flag (Z) is asserted whenever all 8 bits of the ALU output or destination register evaluate to 0 (0b00000000 = 0x00). It is actively tested by conditional branch instructions such as JZ (Jump if Zero) and JNZ (Jump if Not Zero).',
    pedagogicalNote: 'ALU status flags from Module 02, Lesson 7.'
  },
  {
    id: 'q-arith-03',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Intermediate',
    type: 'output_prediction',
    question: 'The CoreLab CPU executes an 8-bit addition of two unsigned bytes:\nOperand A = 0xE0 (224₁₀)\nOperand B = 0x30 (48₁₀)\nWhat is the resulting 8-bit value in the destination register and what are the states of the Carry (C) and Zero (Z) flags?',
    options: [
      'Result = 0x10, Carry Flag C = 0, Zero Flag Z = 0',
      'Result = 0x110 (272₁₀), Carry Flag C = 0, Zero Flag Z = 1',
      'Result = 0x00, Carry Flag C = 1, Zero Flag Z = 1',
      'Result = 0x10 (16₁₀), Carry Flag C = 1, Zero Flag Z = 0'
    ],
    correctAnswerIndex: 3,
    explanation: '0xE0 + 0x30 = 224 + 48 = 272₁₀ = 0x110. Because registers are strictly 8-bit, the low 8 bits (0x10 = 16₁₀) are latched into the register, while the 9th bit sets the Carry Flag (C = 1). Since 0x10 ≠ 0, the Zero Flag Z = 0.',
    pedagogicalNote: 'Unsigned overflow and carry flag mechanics from Module 02, Lesson 6.'
  },
  {
    id: 'q-arith-04',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Intermediate',
    type: 'mcq',
    question: 'What is the crucial difference between the Carry Flag (C) and the Overflow Flag (V) in 8-bit computer arithmetic?',
    options: [
      'Carry (C) detects unsigned arithmetic overflow beyond 8 bits; Overflow (V) detects signed Two\\\'s Complement overflow where two numbers of the same sign produce a result of opposite sign.',
      'Carry is used for subtraction only; Overflow is used for addition only.',
      'Carry indicates a negative result; Overflow indicates a zero result.',
      'There is no difference; they are duplicate hardware pins on the 74LS181 ALU.'
    ],
    correctAnswerIndex: 0,
    explanation: 'Carry Flag (C) is generated when an unsigned addition produces an answer > 255 (or borrow during subtraction). Overflow Flag (V) indicates signed overflow when adding two positive numbers yields a negative result (bit 7 = 1) or adding two negative numbers yields a positive result (bit 7 = 0). Formula: V = C_in(7) ⊕ C_out(7).',
    pedagogicalNote: 'Critical computer arithmetic concept from Module 02, Lesson 7.'
  },
  {
    id: 'q-arith-05',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Advanced',
    type: 'output_prediction',
    question: 'Evaluate the signed 8-bit Two\'s Complement addition:\n  0x70 (+112₁₀)\n+ 0x60 (+96₁₀)\nWhat is the hexadecimal result and what are the final states of the Negative (N) and Overflow (V) flags?',
    options: [
      'Result = 0xD0, Negative Flag N = 0, Overflow Flag V = 0',
      'Result = 0xD0, Negative Flag N = 1, Overflow Flag V = 1',
      'Result = 0xD0, Negative Flag N = 1, Overflow Flag V = 0',
      'Result = 0x30, Negative Flag N = 0, Overflow Flag V = 1'
    ],
    correctAnswerIndex: 1,
    explanation: '0x70 + 0x60 = 0xD0 (binary 1101 0000₂). Since the most significant bit (bit 7) is 1, the Negative flag N = 1. In signed Two\'s complement, 0xD0 represents -48₁₀! Adding two positive numbers (+112 and +96 = +208, which exceeds the max 8-bit signed limit of +127) produced a negative result, so the Overflow flag V = 1.',
    pedagogicalNote: 'Signed overflow diagnostic from Module 02, Lesson 7.'
  },
  {
    id: 'q-arith-06',
    topic: 'arithmetic',
    topicLabel: 'Number Systems & Arithmetic',
    difficulty: 'Advanced',
    type: 'instruction_tracing',
    question: 'A programmer needs to isolate and clear the upper 4 bits of register R0 (value 0x9B) while preserving the lower 4 bits unchanged. Which logical instruction and mask operand should be executed?',
    options: [
      'XOR R0, 0xF0',
      'OR R0, 0x0F',
      'AND R0, 0x0F',
      'NOT R0, 0x0F'
    ],
    correctAnswerIndex: 2,
    explanation: 'Bitwise AND with 0 (mask bit = 0) forces any bit to 0, while AND with 1 (mask bit = 1) preserves the original bit. 0x9B (1001 1011₂) AND 0x0F (0000 1111₂) = 0000 1011₂ (0x0B). The upper 4 bits are cleared to zero and the lower 4 bits remain intact.',
    pedagogicalNote: 'Bitwise masking techniques from Module 04, Lesson 7 and the Logic Masking Lab.'
  },

  // =========================================================================
  // TOPIC 3: DATAPATH & REGISTERS (Module 03)
  // =========================================================================
  {
    id: 'q-data-01',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What is the specific role of the Memory Address Register (MAR) in a processor datapath?',
    options: [
      'It stores the opcode of the instruction currently being executed.',
      'It holds the memory address that is currently being driven onto the memory bus address pins for a read or write operation.',
      'It accumulates intermediate arithmetic calculation results from the ALU.',
      'It counts the total number of clock cycles since the CPU was powered on.'
    ],
    correctAnswerIndex: 1,
    explanation: 'The Memory Address Register (MAR) is connected directly to the address pins of the RAM/ROM chips. Whenever the CPU accesses memory (during instruction fetch or data load/store), the address must first be latched into the MAR.',
    pedagogicalNote: 'Role of MAR covered in Module 03, Lesson 9.'
  },
  {
    id: 'q-data-02',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'In the CoreLab 8-bit CPU datapath, what register holds the current instruction byte fetched from ROM while it is being decoded by the Control Unit?',
    options: [
      'Accumulator (ACC)',
      'Program Counter (PC)',
      'Memory Data Register (MDR)',
      'Instruction Register (IR)'
    ],
    correctAnswerIndex: 3,
    explanation: 'The Instruction Register (IR) holds the opcode byte fetched from memory. Its output wires are connected directly to the instruction decoder logic within the Control Unit to generate timing and multiplexer control signals.',
    pedagogicalNote: 'Special-purpose registers from Module 03, Lesson 3.'
  },
  {
    id: 'q-data-03',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Intermediate',
    type: 'instruction_tracing',
    question: 'Consider the Register Transfer Language (RTL) micro-operation statement:\n  MAR ← PC, PC ← PC + 1\nWhat physical datapath actions occur during this clock cycle?',
    options: [
      'The CPU halts because two registers cannot be accessed on the same clock tick.',
      'MAR is copied into PC first, and then PC increments by 2.',
      'The current value of PC is placed onto the bus and latched into MAR, while the internal PC incrementer concurrently increments the counter for the next cycle.',
      'Memory RAM at address 0 is written to PC.'
    ],
    correctAnswerIndex: 2,
    explanation: 'In RTL, operations separated by commas occur concurrently on the same active clock edge. The existing PC value is gated to the address bus latch (MAR ← PC), and simultaneously the PC internal incrementer advances PC by 1 so it points to the subsequent memory byte.',
    pedagogicalNote: 'Standard Fetch T-State (T0) from Module 03, Lesson 7 and Module 06, Lesson 5.'
  },
  {
    id: 'q-data-04',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Intermediate',
    type: 'scenario',
    question: 'In a single internal bus datapath, why can the CPU NOT perform the two register transfers "R1 ← R0" and "R3 ← R2" within the very same clock cycle?',
    options: [
      'A single shared bus can only convey one data word at a time; two simultaneous source drivers (R0 and R2) would cause electrical bus conflict.',
      'Register R3 does not have a write-enable control line.',
      'The ALU must always be engaged on every clock pulse.',
      'Clock pulses only alternate between even and odd registers.'
    ],
    correctAnswerIndex: 0,
    explanation: 'In a single-bus microarchitecture, all registers share one physical 8-bit bus. Because only one register can assert its output enable (BUS_OE) onto the shared bus wires without bus contention, transfers with distinct sources must be executed sequentially across separate clock cycles.',
    pedagogicalNote: 'Single-bus microarchitecture trade-offs from Module 03, Lesson 6.'
  },
  {
    id: 'q-data-05',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Advanced',
    type: 'instruction_tracing',
    question: 'Trace the complete micro-operation sequence to execute the memory read instruction "LOAD R0, [0x2A]" across T-states T0 through T4 in the CoreLab Harvard CPU:',
    options: [
      'T0: MAR ← PC, PC ← PC+1\\nT1: IR ← Mem[MAR]\\nT2: MAR ← Mem[PC], PC ← PC+1 (Fetch operand addr)\\nT3: MDR ← Mem[MAR] (Read RAM data)\\nT4: R0 ← MDR (Write-Back)',
      'T0: R0 ← Mem[0x2A]\\nT1: PC ← PC+1\\nT2: Halt',
      'T0: MAR ← 0x2A\\nT1: MDR ← R0\\nT2: Mem[MAR] ← MDR',
      'T0: IR ← PC\\nT1: MAR ← IR\\nT2: R0 ← MAR\\nT3: PC ← PC+1'
    ],
    correctAnswerIndex: 0,
    explanation: 'Executing LOAD R0, [addr] requires 5 T-states: T0 fetches the LOAD opcode byte into IR and increments PC. T1 decodes the opcode. T2 fetches the immediate address byte (0x2A) from ROM into MAR and increments PC. T3 asserts RAM Chip Select to read the data word into MDR. T4 gates MDR onto the central bus and latches it into destination register R0.',
    pedagogicalNote: 'Exact execution trace modeled in the CoreLab Basic Simulator and Module 06, Lesson 2.'
  },
  {
    id: 'q-data-06',
    topic: 'datapath',
    topicLabel: 'CPU Architecture & Datapath',
    difficulty: 'Advanced',
    type: 'mcq',
    question: 'How does a Microprogrammed Control Unit differ from a Hardwired Control Unit in microarchitecture design?',
    options: [
      'A hardwired CU is reprogrammable via software firmware updates, whereas microcode is permanently etched in copper wires.',
      'A microprogrammed CU requires no clock signal, whereas a hardwired CU requires a multi-phase clock.',
      'A microprogrammed CU stores control words in a microcode ROM and sequences them like a miniature processor; a hardwired CU uses combinational logic gates and flip-flop state machines for maximum speed.',
      'A microprogrammed CU can only execute arithmetic operations, not branching or memory loads.'
    ],
    correctAnswerIndex: 2,
    explanation: 'Hardwired control units generate control signals directly using fixed combinational gates (decoders, multiplexers) and state counters; they are extremely fast but rigid. Microprogrammed control units read sequences of micro-instructions from a dedicated Control Memory (ROM); they are easier to design, modify, and support complex CISC instructions, but typically slower due to ROM access delays.',
    pedagogicalNote: 'Hardwired vs Microprogrammed Control from Module 06, Lesson 4.'
  },

  // =========================================================================
  // TOPIC 4: ASSEMBLY & INSTRUCTIONS (Module 04)
  // =========================================================================
  {
    id: 'q-asm-01',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Beginner',
    type: 'output_prediction',
    question: 'Trace the execution of this assembly sequence in the CoreLab CPU:\n  MOV R0, 25\n  MOV R1, 17\n  ADD R0, R1\n  SUB R0, 10\nWhat is the final decimal value stored in register R0 upon reaching HALT?',
    options: [
      '42',
      '32',
      '15',
      '52'
    ],
    correctAnswerIndex: 1,
    explanation: '1. MOV R0, 25 loads decimal 25 into R0. 2. MOV R1, 17 loads 17 into R1. 3. ADD R0, R1 computes 25 + 17 = 42 and writes it to R0. 4. SUB R0, 10 computes 42 - 10 = 32 and writes it to R0. Final R0 = 32 (0x20).',
    pedagogicalNote: 'Basic register arithmetic tracing from Module 04, Lesson 6.'
  },
  {
    id: 'q-asm-02',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'Which addressing mode is used in the instruction "MOV R0, 42"?',
    options: [
      'Indexed Addressing',
      'Register Indirect Addressing',
      'Direct (Absolute) Memory Addressing',
      'Immediate Addressing'
    ],
    correctAnswerIndex: 3,
    explanation: 'In Immediate Addressing, the operand value itself (here 42) is embedded directly within the instruction bytecode bytes following the opcode. No memory or register dereferencing is required.',
    pedagogicalNote: 'Addressing modes from Module 04, Lesson 7.'
  },
  {
    id: 'q-asm-03',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Intermediate',
    type: 'output_prediction',
    question: 'Analyze the following assembly loop:\n  MOV R0, 3\n  MOV R1, 0\nLOOP:\n  ADD R1, 5\n  DEC R0\n  JNZ LOOP\n  HALT\nWhat is the value of register R1 when the program halts?',
    options: [
      '5',
      '10',
      '15',
      '20'
    ],
    correctAnswerIndex: 2,
    explanation: 'Initial: R0 = 3, R1 = 0. Iteration 1: R1 = 0+5=5, DEC R0 gives R0=2 (Z=0). JNZ branches to LOOP. Iteration 2: R1 = 5+5=10, DEC R0 gives R0=1 (Z=0). JNZ branches to LOOP. Iteration 3: R1 = 10+5=15, DEC R0 gives R0=0 (Z=1). JNZ condition fails. CPU reaches HALT with R1 = 15.',
    pedagogicalNote: 'Conditional looping and Zero Flag evaluation from Module 04, Lesson 9.'
  },
  {
    id: 'q-asm-04',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Intermediate',
    type: 'mcq',
    question: 'What distinguishes "Direct Addressing" (e.g. LOAD R0, [0x50]) from "Register Indirect Addressing" (e.g. LOAD R0, [R2])?',
    options: [
      'Direct Addressing embeds the explicit memory address in the instruction; Register Indirect Addressing uses the address stored inside a pointer register (R2).',
      'Direct Addressing can only access ROM; Register Indirect can only access registers.',
      'Register Indirect Addressing requires zero clock cycles to execute.',
      'Direct Addressing can only load constants, not RAM bytes.'
    ],
    correctAnswerIndex: 0,
    explanation: 'In Direct Addressing, the effective address (0x50) is fixed at compile time and encoded into the instruction. In Register Indirect Addressing, the effective address is dynamic and loaded from a general-purpose register (e.g. [R2]), which enables array indexing, pointers, and memory buffers.',
    pedagogicalNote: 'Pointer concepts and addressing modes from Module 04, Lesson 7.'
  },
  {
    id: 'q-asm-05',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Advanced',
    type: 'scenario',
    question: 'A student writes a subroutine call in assembly:\n  CALL CalculateSum\nWhen the CALL instruction executes, what hardware operations occur to the Stack Pointer (SP) and Program Counter (PC)?',
    options: [
      'SP increments by 4 and the processor executes an interrupt vector.',
      'PC is cleared to 0x00 and SP is reset to 0xFF.',
      'All general-purpose registers R0-R3 are automatically saved to ROM.',
      'The return address (PC of the instruction following CALL) is pushed onto the stack (Mem[SP] ← PC, SP ← SP - 1), and PC is updated to the subroutine target address.'
    ],
    correctAnswerIndex: 3,
    explanation: 'When CALL executes, the processor must remember where to resume upon completion. It saves the return address by pushing the current incremented PC onto the stack and decrementing the Stack Pointer (SP). Then PC is loaded with the subroutine address. When RET executes later, it pops the address back into PC.',
    pedagogicalNote: 'Subroutine call mechanics from Module 04, Lesson 8 and Stack Operations Lab.'
  },
  {
    id: 'q-asm-06',
    topic: 'assembly',
    topicLabel: 'Machine Instructions & Assembly',
    difficulty: 'Advanced',
    type: 'output_prediction',
    question: 'Given the following assembly fragment:\n  MOV R0, 10\n  MOV R1, 10\n  CMP R0, R1\n  JZ TARGET\n  MOV R2, 99\n  HALT\nTARGET:\n  MOV R2, 42\n  HALT\nWhat will be the final value in R2, and why?',
    options: [
      'R2 = 99, because CMP overwrites R0 with 0, disabling the jump.',
      'R2 = 42, because CMP R0, R1 performs (R0 - R1) = 0 without saving the difference, setting the Zero Flag Z = 1, so JZ branches.',
      'R2 = 0, because CMP resets all registers to zero.',
      'The CPU throws an illegal opcode exception.'
    ],
    correctAnswerIndex: 1,
    explanation: 'The CMP (Compare) instruction performs an internal ALU subtraction (R0 - R1) to update the status flags (Z, C, N, V) without modifying the source registers. Since 10 - 10 = 0, the Zero Flag is set to 1. The subsequent JZ (Jump if Zero) sees Z = 1 and redirects execution to TARGET, setting R2 = 42.',
    pedagogicalNote: 'Comparison and conditional branching mechanics from Module 04, Lesson 9.'
  },

  // =========================================================================
  // TOPIC 5: MEMORY, CACHE & I/O (Module 05)
  // =========================================================================
  {
    id: 'q-mem-01',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'Why is Static RAM (SRAM) used for CPU caches while Dynamic RAM (DRAM) is used for Main Memory?',
    options: [
      'SRAM cannot store binary data, only analog signals.',
      'SRAM is non-volatile and retains data without power, whereas DRAM loses data immediately upon read.',
      'DRAM is built on magnetic tape reels, whereas SRAM is solid state.',
      'SRAM uses 6-transistor bistable latches that are extremely fast and require no refresh cycles, but have lower density; DRAM uses 1 transistor + 1 capacitor per cell, which is denser and cheaper but slower and requires periodic refresh.'
    ],
    correctAnswerIndex: 3,
    explanation: 'SRAM provides access times of < 1-2 ns using cross-coupled inverters (6T cells), making it ideal for high-speed L1/L2 caches despite high cost and low density. DRAM stores charge on microscopic capacitors (1T-1C cell), allowing billions of cells per chip at low cost, but requiring destructive reads and periodic recharge (refresh) cycles.',
    pedagogicalNote: 'SRAM vs DRAM comparison from Module 05, Lesson 3.'
  },
  {
    id: 'q-mem-02',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What is the primary benefit of Direct Memory Access (DMA) in computer systems?',
    options: [
      'It increases the physical clock speed of the processor core by 400%.',
      'It allows high-speed I/O devices (like SSDs or network controllers) to transfer blocks of data directly to/from RAM without CPU intervention for every byte.',
      'It converts serial ASCII characters directly into machine opcodes.',
      'It eliminates the need for main memory RAM altogether.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Without DMA (programmed I/O or interrupt-driven I/O), the CPU must execute an instruction for every single byte transferred between I/O and memory. A DMA controller takes control of the system bus and transfers entire data blocks directly between device and RAM, freeing the CPU to execute instructions concurrently.',
    pedagogicalNote: 'Direct Memory Access from Module 05, Lesson 11.'
  },
  {
    id: 'q-mem-03',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Intermediate',
    type: 'scenario',
    question: 'A computer has 16-bit byte addresses and a direct-mapped cache with 256 cache lines. Each cache line holds a 16-byte block. How are the 16 address bits partitioned into Tag, Index, and Offset fields?',
    options: [
      'Tag = 4 bits, Index = 8 bits, Offset = 4 bits',
      'Tag = 8 bits, Index = 4 bits, Offset = 4 bits',
      'Tag = 6 bits, Index = 6 bits, Offset = 4 bits',
      'Tag = 2 bits, Index = 8 bits, Offset = 6 bits'
    ],
    correctAnswerIndex: 0,
    explanation: '1. Block size = 16 bytes = 2⁴ bytes → Offset = 4 bits.\n2. Number of cache lines = 256 lines = 2⁸ lines → Index = 8 bits.\n3. Total address bits = 16 bits. Therefore, Tag = 16 - (Index + Offset) = 16 - (8 + 4) = 4 bits.\nBit partition: [Tag: 4 bits | Index: 8 bits | Offset: 4 bits].',
    pedagogicalNote: 'Direct-mapped cache geometry covered in Module 05, Lesson 7 and the Cache Calc Lab.'
  },
  {
    id: 'q-mem-04',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Intermediate',
    type: 'scenario',
    question: 'A CPU system has a primary cache with a Hit Time of 1 ns, a Cache Miss Rate of 5% (0.05), and a Main Memory Miss Penalty of 40 ns. What is the Average Memory Access Time (AMAT)?',
    options: [
      '41.0 ns',
      '2.0 ns',
      '3.0 ns',
      '5.5 ns'
    ],
    correctAnswerIndex: 2,
    explanation: 'AMAT = Hit Time + (Miss Rate × Miss Penalty). Here: AMAT = 1 ns + (0.05 × 40 ns) = 1 ns + 2.0 ns = 3.0 ns.',
    pedagogicalNote: 'Standard memory hierarchy calculation from Module 05, Lesson 7.'
  },
  {
    id: 'q-mem-05',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Advanced',
    type: 'instruction_tracing',
    question: 'A 2-way set-associative cache uses the Least Recently Used (LRU) replacement policy. A specific cache set already holds blocks [A, B] with A being the most recently accessed. The CPU accesses block C, causing a cache miss. Which block is evicted and replaced?',
    options: [
      'Block A is evicted because it was accessed most recently.',
      'Block B is evicted because it is the least recently used.',
      'Both Block A and Block B are cleared to zero.',
      'Neither block is evicted; a cache miss causes an immediate crash.'
    ],
    correctAnswerIndex: 1,
    explanation: 'Under LRU (Least Recently Used) replacement, when all ways in a set are occupied and a miss occurs, the block that has gone the longest time without being referenced is evicted. Since A was referenced recently and B was not, B is selected for eviction to make room for C.',
    pedagogicalNote: 'Cache replacement policies from Module 05, Lesson 6 and Cache Replacement Lab.'
  },
  {
    id: 'q-mem-06',
    topic: 'memory',
    topicLabel: 'Memory & I/O Organisation',
    difficulty: 'Advanced',
    type: 'scenario',
    question: 'When a hardware peripheral asserts an Interrupt Request (INTR) signal, what is the exact hardware sequence executed by the CPU before jumping to the Interrupt Service Routine (ISR)?',
    options: [
      'The CPU reboots the motherboard and executes from address 0x00.',
      'The CPU immediately terminates the instruction halfway through execution and discards all register contents.',
      'The CPU completes the currently executing instruction, pushes the Program Counter and Status Flags onto the stack, acknowledges the interrupt, and loads PC with the ISR vector address.',
      'The CPU writes all 256 bytes of RAM to ROM.'
    ],
    correctAnswerIndex: 2,
    explanation: 'Interrupts are sampled at the end of the current instruction cycle. If an unmasked interrupt is active, the CPU completes the current instruction, pushes PC (return address) and the Flags register to the stack to preserve processor state, sends an INTA (acknowledge) strobe, reads the interrupt vector, and branches to the ISR.',
    pedagogicalNote: 'Hardware interrupt sequencing from Module 05, Lesson 10.'
  },

  // =========================================================================
  // TOPIC 6: EXECUTION & PIPELINING (Module 06)
  // =========================================================================
  {
    id: 'q-pipe-01',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'What are the canonical 5 stages of the classic RISC processor pipeline defined by Patterson & Hennessy?',
    options: [
      'IF (Instruction Fetch), ID (Instruction Decode), EX (Execution), MEM (Memory Access), WB (Write-Back)',
      'Boot, Compile, Link, Load, Execute',
      'Fetch, Read, Write, Verify, Clear',
      'ALU, Bus, RAM, ROM, Register'
    ],
    correctAnswerIndex: 0,
    explanation: 'The classic 5-stage RISC pipeline consists of: 1. IF (Instruction Fetch from I-Cache), 2. ID (Decode opcode and read register file), 3. EX (Execute ALU operation or calculate address), 4. MEM (Read/write data to D-Cache), 5. WB (Write result back to register file).',
    pedagogicalNote: 'Classic 5-stage RISC pipeline from Module 06, Lesson 7.'
  },
  {
    id: 'q-pipe-02',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Beginner',
    type: 'mcq',
    question: 'Does instruction pipelining decrease the latency (execution time) of an individual instruction?',
    options: [
      'Only for branch instructions.',
      'Yes. Each individual instruction completes in 1/5th of the original clock time.',
      'Yes, because clock frequency is automatically multiplied by the number of stages.',
      'No. Pipelining increases instruction throughput (rate of completed instructions), but individual instruction latency remains the same or slightly increases due to pipeline register overhead.'
    ],
    correctAnswerIndex: 3,
    explanation: 'A fundamental rule of computer architecture: Pipelining overlaps the execution of multiple independent instructions across hardware stages. Throughput increases by up to k×, but an individual instruction still takes all k stages to complete.',
    pedagogicalNote: 'Throughput vs Latency distinction from Module 06, Lesson 6.'
  },
  {
    id: 'q-pipe-03',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Intermediate',
    type: 'scenario',
    question: 'Identify the hazard type present in this back-to-back assembly code sequence for a 5-stage pipeline without forwarding:\n  ADD R1, R2, R3   ; Writes result into R1 in Write-Back stage\n  SUB R4, R1, R5   ; Reads operand R1 in Decode stage',
    options: [
      'RAW (Read-After-Write) Data Hazard',
      'Structural Hazard',
      'Control Hazard',
      'WAR (Write-After-Read) Hazard'
    ],
    correctAnswerIndex: 0,
    explanation: 'This is a classic Read-After-Write (RAW) true data dependency. SUB requires the updated value of R1 during its ID stage (Cycle 2), but ADD does not write its result back into R1 until its WB stage (Cycle 5). Without data forwarding, the pipeline must stall 2 clock cycles.',
    pedagogicalNote: 'Data hazards and dependencies from Module 06, Lesson 8 and Lesson 9.'
  },
  {
    id: 'q-pipe-04',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Intermediate',
    type: 'instruction_tracing',
    question: 'How does Hardware Data Forwarding (Bypassing) resolve the RAW data hazard between "ADD R1, R2, R3" and "SUB R4, R1, R5" without inserting pipeline stalls?',
    options: [
      'It moves SUB ahead of ADD in the instruction stream.',
      'It pauses the CPU clock for 3 full cycles.',
      'It converts the SUB instruction into an ADD instruction.',
      'The Forwarding Unit detects that ADD\\\'s destination (R1) is ready at the output of the EX stage and routes it directly to the ALU multiplexer input for SUB via dedicated internal bypass buses.'
    ],
    correctAnswerIndex: 3,
    explanation: 'ADD calculates R2 + R3 at the end of its EX stage (Cycle 3). Instead of waiting for Write-Back (Cycle 5), the Forwarding Unit taps the EX/MEM pipeline register and feeds the result directly to the ALU input multiplexer in Cycle 4 when SUB enters EX, achieving zero-stall execution.',
    pedagogicalNote: 'Hardware forwarding mechanisms from Module 06, Lesson 11 and Pipeline Visualizer.'
  },
  {
    id: 'q-pipe-05',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Advanced',
    type: 'scenario',
    question: 'Why CANNOT hardware forwarding eliminate the stall in the following "Load-Use" data dependency?\n  LOAD R1, [0x40]\n  ADD  R2, R1, R3',
    options: [
      'The register file does not have an R1 latch.',
      'LOAD instructions do not produce an architectural result.',
      'LOAD does not have valid data ready until the end of its MEM stage (Cycle 4), whereas ADD requires the operand at the start of its EX stage (Cycle 3); backwards time travel in hardware is impossible.',
      'Data RAM cannot be read during pipelined execution.'
    ],
    correctAnswerIndex: 2,
    explanation: 'The load-use hazard is the one data hazard that cannot be completely bypassed with forwarding. Because the loaded data word only emerges from the Data Cache / RAM at the end of the MEM stage, an immediate dependent instruction in EX would need data before it physically exists. Hence, a mandatory 1-cycle stall (bubble) is required.',
    pedagogicalNote: 'Load-Use penalty from Module 06, Lesson 10.'
  },
  {
    id: 'q-pipe-06',
    topic: 'pipelining',
    topicLabel: 'Instruction Execution & Pipelining',
    difficulty: 'Advanced',
    type: 'scenario',
    question: 'A dynamic 2-bit saturating counter branch predictor is currently in the "Strongly Taken" (11) state. The branch instruction is evaluated at runtime and is NOT TAKEN. What is the new state of the predictor, and what will it predict on the very next branch encounter?',
    options: [
      'New State = Strongly Not Taken (00); it will predict NOT TAKEN.',
      'New State = Weakly Taken (10); it will still predict TAKEN.',
      'New State = Weakly Not Taken (01); it will predict NOT TAKEN.',
      'The counter resets to zero and halts execution.'
    ],
    correctAnswerIndex: 1,
    explanation: 'A 2-bit saturating counter FSM has 4 states: 11 (Strongly Taken), 10 (Weakly Taken), 01 (Weakly Not Taken), 00 (Strongly Not Taken). When in state 11 (Strongly Taken), an unexpected "Not Taken" outcome decrements the counter by 1 to state 10 (Weakly Taken). Because state 10 still has MSB = 1, it will continue to predict TAKEN on the next encounter.',
    pedagogicalNote: 'Dynamic branch prediction FSM from Module 06, Lesson 11 and Branch Predictor Lab.'
  }
];

export function getQuestionsByTopic(topic: AssessmentTopic): AssessmentQuestion[] {
  return ASSESSMENT_QUESTIONS.filter(q => q.topic === topic);
}

export function getQuestionsByDifficulty(difficulty: DifficultyLevel): AssessmentQuestion[] {
  return ASSESSMENT_QUESTIONS.filter(q => q.difficulty === difficulty);
}

export function getComprehensiveExamQuestions(count = 18): AssessmentQuestion[] {
  // Balanced selection: 3 questions from each of the 6 topics (1 Beginner, 1 Intermediate, 1 Advanced)
  const topics: AssessmentTopic[] = ['fundamentals', 'arithmetic', 'datapath', 'assembly', 'memory', 'pipelining'];
  const result: AssessmentQuestion[] = [];

  topics.forEach(topic => {
    const topicQs = ASSESSMENT_QUESTIONS.filter(q => q.topic === topic);
    const beg = topicQs.find(q => q.difficulty === 'Beginner');
    const inter = topicQs.find(q => q.difficulty === 'Intermediate');
    const adv = topicQs.find(q => q.difficulty === 'Advanced');

    if (beg) result.push(beg);
    if (inter) result.push(inter);
    if (adv) result.push(adv);
  });

  return result.slice(0, count);
}

