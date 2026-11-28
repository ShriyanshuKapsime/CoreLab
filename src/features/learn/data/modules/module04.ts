import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_04: CurriculumModule = {
  id: 'mod-04',
  number: 4,
  title: 'Machine Instructions and Assembly Language',
  subtitle: 'Instruction Encoding, Addressing Modes & Assembly Programming',
  description: 'Understand how machine instructions are encoded into binary bitfields, master the CoreLab 8-bit instruction set architecture (ISA), explore addressing modes, and write assembly programs.',
  difficulty: 'Intermediate',
  estimatedHours: '3.5 Hours',
  lessons: [
    {
      id: 'mod-04-les-01',
      moduleId: 'mod-04',
      lessonNumber: 1,
      title: 'Introduction to Machine Instructions',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Define a machine instruction as the fundamental atomic command executed by hardware.',
        'Distinguish between assembly source code (human-readable text) and machine code (binary bytes).',
        'Analyze how processors fetch and execute instructions sequentially.'
      ],
      theory: {
        introduction: 'A machine instruction is an electronically encoded binary command that instructs the CPU hardware to perform a single atomic operation: such as adding two registers, loading a byte from memory, or branching to a new address.',
        sections: [
          {
            title: '1. The Assembly to Machine Code Pipeline',
            content: 'High-level languages (C, Rust, Python) are converted by compilers and assemblers into machine instructions. For example, the assembly statement:\n`MOV R0, 18`\nis assembled in CoreLab into machine bytecode:\n`0x01 0x00 0x12` (Binary: `00000001 00000000 00010010`).\nThe CPU silicon executes the binary bytes directly.'
          },
          {
            title: '2. The CoreLab ISA vs Commercial ISAs',
            content: 'Commercial ISAs like x86-64 and ARM64 contain over 1,500 complex instructions with multi-byte variable prefixes. CoreLab is an educational 8-bit load/store architecture designed to illuminate fundamental computer organisation principles cleanly without industrial bloat.'
          }
        ]
      },
      diagramType: 'instruction_format',
      interactiveDemoType: 'instruction_format',
      workedExamples: [
          {
            title: 'Encoding ADD Instruction Bytecode',
            problem: 'Given opcode byte for ADD is 0x04, register code for R0 is 0x00, and R1 is 0x01, show the machine bytecode representation for `ADD R0, R1`.',
          steps: [
            'Opcode byte = 0x04 (ADD)',
            'Destination Register = 0x00 (R0)',
            'Source Register = 0x01 (R1)',
            'Full bytecode stream: 04 00 01'
          ],
          solution: 'Machine code: 0x04 0x00 0x01 (3 bytes in ROM).'
        }
      ],
      summary: {
        keyTakeaways: [
          'Machine code consists of binary bytes stored in memory; assembly is the human-readable symbolic equivalent.',
          'The assembler translates mnemonics (MOV, ADD) and register names into numeric opcodes and register codes.',
          'CoreLab uses clean 8-bit byte-oriented instruction formats.'
        ],
        terminology: [
          { term: 'Mnemonic', definition: 'A short, memorable abbreviation representing a machine instruction (e.g., MOV, ADD, JMP).' },
          { term: 'Machine Code', definition: 'The executable binary representation of program instructions decoded directly by hardware.' }
        ]
      },
      quiz: [
        {
          question: 'What is the role of an Assembler in computer programming?',
          options: [
            'Translates human-readable assembly mnemonics into binary machine code bytes',
            'Executes high-level JavaScript inside web browsers',
            'Increases the physical clock frequency of the processor',
            'Encrypts hard drives for security'
          ],
          correctAnswerIndex: 0,
          explanation: 'The assembler translates symbolic assembly language into executable binary machine code.'
        }
      ]
    },
    {
      id: 'mod-04-les-02',
      moduleId: 'mod-04',
      lessonNumber: 2,
      title: 'Instruction Format and Opcode',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Analyze how an instruction word is partitioned into Opcode and Operand bitfields.',
        'Understand fixed-length vs variable-length instruction formats.',
        'Trace how the Opcode Decoder PLA extracts operation semantics from the instruction byte.'
      ],
      theory: {
        introduction: 'Every machine instruction is divided into fields. The most crucial field is the Operation Code (Opcode), which tells the hardware which operation to perform.',
        sections: [
          {
            title: '1. Anatomy of an Instruction Format',
            content: 'An instruction format defines the layout of bits within an instruction word:\n[ Opcode Field | Mode Field | Destination Register | Source / Operand Field ]\n• In Fixed-Length ISAs (like RISC-V and MIPS), every instruction is strictly 32 bits wide, simplifying pipelining.\n• In Variable-Length ISAs (like x86 and CoreLab), instructions can be 1, 2, or 3 bytes long depending on whether they carry immediate constants or memory addresses.'
          }
        ]
      },
      diagramType: 'instruction_format',
      workedExamples: [
        {
          title: 'Instruction Length Analysis in CoreLab',
          problem: 'Determine the length in bytes of the following CoreLab instructions: (1) `HALT`, (2) `INC R0`, (3) `MOV R0, 42`.',
          steps: [
            '(1) `HALT` requires only the opcode byte: 1 byte (0xFF).',
            '(2) `INC R0` requires opcode + register operand: 2 bytes (0x06 0x00).',
            '(3) `MOV R0, 42` requires opcode + dest register + immediate value 42: 3 bytes (0x01 0x00 0x2A).'
          ],
          solution: 'HALT = 1 byte, INC R0 = 2 bytes, MOV R0, 42 = 3 bytes.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The opcode specifies the operation; operand fields specify where data resides.',
          'CoreLab instructions range from 1 to 3 bytes depending on addressing requirements.',
          'The Instruction Register (IR) holds the opcode byte for the decoder.'
        ],
        terminology: [
          { term: 'Opcode (Operation Code)', definition: 'The portion of a machine instruction that specifies the basic operation to be performed.' },
          { term: 'Fixed-Length Instruction', definition: 'An ISA where every instruction occupies the exact same number of bits.' }
        ]
      },
      quiz: [
        {
          question: 'What information does the Opcode field convey to the CPU?',
          options: [
            'Which specific operation (e.g. ADD, SUB, MOV) the CPU must execute',
            'The serial number of the motherboard',
            'The current temperature of the silicon die',
            'The IP address of the network interface'
          ],
          correctAnswerIndex: 0,
          explanation: 'The Opcode defines the operation type (arithmetic, branch, data movement) to be executed.'
        }
      ]
    },
    {
      id: 'mod-04-les-03',
      moduleId: 'mod-04',
      lessonNumber: 3,
      title: 'Operands and Instruction Encoding',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Differentiate between 0-address, 1-address, 2-address, and 3-address machine formats.',
        'Understand how register numbers (R0=0, R1=1, R2=2, R3=3) are encoded into binary.',
        'Trace immediate constants and direct memory addresses inside machine words.'
      ],
      theory: {
        introduction: 'Operands are the inputs and destinations manipulated by an instruction. Depending on architectural style, instructions may explicitly specify zero, one, two, or three operand addresses.',
        sections: [
          {
            title: '1. Address Architectures',
            content: '• 3-Address Format (RISC): `ADD R0, R1, R2` (R0 ← R1 + R2). Destination and both sources are explicit.\n• 2-Address Format (CoreLab, x86): `ADD R0, R1` (R0 ← R0 + R1). Destination register is overwritten by the result.\n• 1-Address Format (Accumulator): `ADD R1` (ACC ← ACC + R1). The accumulator is implicitly both source and destination.\n• 0-Address Format (Stack): `ADD` (Pops two operands from stack and pushes result).'
          }
        ]
      },
      diagramType: 'instruction_format',
      workedExamples: [
        {
          title: 'Evaluating Expression in 2-Address vs 3-Address',
          problem: 'Show the instruction sequence to compute X = (A + B) * (C - D) using a 2-address machine like CoreLab.',
          steps: [
            'Load A into R0: MOV R0, A',
            'Add B to R0: ADD R0, B (R0 now holds A + B)',
            'Load C into R1: MOV R1, C',
            'Subtract D from R1: SUB R1, D (R1 now holds C - D)',
            'Multiply R0 and R1: MUL R0, R1 (R0 holds final result)'
          ],
          solution: 'Five 2-address instructions compute the compound expression.'
        }
      ],
      summary: {
        keyTakeaways: [
          'CoreLab uses a 2-address format where the first operand is both source and destination.',
          'Register codes are encoded compactly (2 bits can select 1 of 4 registers).',
          'Immediate constants reside in instruction memory directly following the opcode.'
        ],
        terminology: [
          { term: '2-Address Machine', definition: 'An ISA where instructions specify two operands, with one operand serving as both source and destination.' }
        ]
      },
      quiz: [
        {
          question: 'In a 2-address instruction like `ADD R0, R1`, where is the resulting sum stored?',
          options: [
            'In register R0 (overwriting the previous value of R0)',
            'In register R1',
            'In the Program Counter',
            'In Data RAM address 0x00'
          ],
          correctAnswerIndex: 0,
          explanation: 'In 2-address format, the first operand (R0) serves as both an input operand and the destination.'
        }
      ]
    },
    {
      id: 'mod-04-les-04',
      moduleId: 'mod-04',
      lessonNumber: 4,
      title: 'Assembly Language Fundamentals',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the structure of an assembly program: labels, mnemonics, operands, and comments.',
        'Analyze how symbol tables resolve labels into memory addresses.',
        'Write clean, readable assembly with meaningful documentation.'
      ],
      theory: {
        introduction: 'Assembly language is the human-readable text representation of machine instructions. It frees programmers from memorizing numeric hex opcodes and computing raw memory jump offsets manually.',
        sections: [
          {
            title: '1. Elements of an Assembly Statement',
            content: 'A standard assembly line contains four potential fields:\n[Label:]  Mnemonic  [Operands]  [; Comment]\n• Label: A symbolic name representing a ROM memory address (e.g., `loop_start:`).\n• Mnemonic: The instruction opcode name (e.g., `MOV`, `ADD`, `JNZ`).\n• Operands: Registers, constants, or memory addresses.\n• Comment: Notes starting with `;` ignored by the assembler.'
          },
          {
            title: '2. The Two-Pass Assembler',
            content: 'Assemblers process source code in two passes:\n• Pass 1: Scans lines, records memory addresses for all labels, and builds the Symbol Table.\n• Pass 2: Translates mnemonics into opcode bytes and replaces label references with their resolved memory addresses from the symbol table.'
          }
        ]
      },
      diagramType: 'instruction_format',
      interactiveDemoType: 'instruction_format',
      workedExamples: [
        {
          title: 'Symbol Table Generation',
          problem: 'Given the assembly snippet below, construct the symbol table:\n0x00: MOV R0, 10\n0x01: loop:\n0x01: DEC R0\n0x02: JNZ loop\n0x03: HALT',
          steps: [
            'Address 0x00: Instruction MOV R0, 10.',
            'Address 0x01: Label `loop:` is defined at address 0x01.',
            'Address 0x01: Instruction DEC R0.',
            'Address 0x02: Instruction JNZ references `loop`, which resolves to target address 0x01.',
            'Address 0x03: Instruction HALT.'
          ],
          solution: 'Symbol Table: `loop` = 0x01.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Labels allow branching without hardcoding numeric memory addresses.',
          'The assembler uses a symbol table to map labels to ROM addresses.',
          'Comments clarify algorithmic intent in low-level code.'
        ],
        terminology: [
          { term: 'Symbol Table', definition: 'A data structure built by an assembler mapping label names to their numeric memory addresses.' },
          { term: 'Two-Pass Assembler', definition: 'An assembler that scans code twice: first to collect labels, second to generate machine bytecode.' }
        ]
      },
      quiz: [
        {
          question: 'What is the purpose of Pass 1 in a two-pass assembler?',
          options: [
            'To scan all lines, track address counters, and build the symbol table of labels',
            'To optimize memory caches',
            'To download dependencies from the internet',
            'To execute the first instruction'
          ],
          correctAnswerIndex: 0,
          explanation: 'Pass 1 identifies all labels and assigns their corresponding memory addresses into the symbol table.'
        }
      ]
    },
    {
      id: 'mod-04-les-05',
      moduleId: 'mod-04',
      lessonNumber: 5,
      title: 'Data Transfer Instructions',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Master the three data transfer instructions in CoreLab: MOV, LOAD, and STORE.',
        'Distinguish between register-to-register, immediate, and memory data transfers.',
        'Understand why data movement instructions DO NOT alter CPU condition flags.'
      ],
      theory: {
        introduction: 'Data transfer instructions copy binary words between registers, between memory and registers, or load immediate constants. They are the most frequently executed instructions in software.',
        sections: [
          {
            title: '1. The CoreLab Data Transfer Triad',
            content: '1. `MOV dest, src`: Copies data between registers (e.g. `MOV R0, R1`) or loads an immediate constant into a register (e.g. `MOV R0, 18`). Does not touch Data RAM.\n2. `LOAD dest, [addr]`: Reads an 8-bit byte from Data RAM into a register (e.g. `LOAD R1, [50]`). Activates MAR and MDR.\n3. `STORE [addr], src`: Writes an 8-bit byte from a register into Data RAM (e.g. `STORE [50], R0`). Activates MAR, MDR, and RAM_WE.'
          },
          {
            title: '2. Flag Preservation Rule',
            content: 'In CoreLab (and most classical architectures), data transfer instructions (MOV, LOAD, STORE) do NOT modify the status flags (Z, C, N, V). Flags are reserved strictly for arithmetic and logic results!'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Memory Round-Trip Transfer',
          problem: 'Write a 3-instruction sequence that initializes R0 with 42, stores it into Data RAM location 0x20, and loads it back into R2.',
          steps: [
            '1. `MOV R0, 42` ; R0 ← 42',
            '2. `STORE [0x20], R0` ; RAM[0x20] ← R0 (42)',
            '3. `LOAD R2, [0x20]` ; R2 ← RAM[0x20] (42)'
          ],
          solution: 'Value 42 is copied through RAM and retrieved into R2 with zero data loss.'
        }
      ],
      summary: {
        keyTakeaways: [
          'MOV operates within registers; LOAD reads from RAM; STORE writes to RAM.',
          'Data transfers preserve status flags completely intact.',
          'CoreLab separates ROM code memory from RAM data memory.'
        ],
        terminology: [
          { term: 'Immediate Value', definition: 'A constant numeric operand embedded directly within the instruction code itself.' },
          { term: 'Memory Dereference', definition: 'Accessing the data byte located at a specific numeric address enclosed in brackets `[addr]`.' }
        ]
      },
      quiz: [
        {
          question: 'Do data transfer instructions like `MOV R0, 0` set the Zero flag (Z)?',
          options: [
            'No, data movement instructions do not modify status flags in CoreLab',
            'Yes, any value containing zero sets the flag',
            'Yes, but only in signed mode',
            'Only if the destination is the Accumulator'
          ],
          correctAnswerIndex: 0,
          explanation: 'Data transfer instructions preserve the condition flags so that flags computed by prior arithmetic can be evaluated after register moves.'
        }
      ]
    },
    {
      id: 'mod-04-les-06',
      moduleId: 'mod-04',
      lessonNumber: 6,
      title: 'Arithmetic and Logical Instructions',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Master the full suite of arithmetic and logic instructions: ADD, SUB, INC, DEC, AND, OR, XOR, NOT.',
        'Analyze operand behavior in 2-address instructions: Dest ← Dest (op) Source.',
        'Trace flag updates for every operation.'
      ],
      theory: {
        introduction: 'Arithmetic and logical instructions invoke the ALU to compute new data words from existing register contents.',
        sections: [
          {
            title: '1. Arithmetic Instructions',
            content: '• `ADD dest, src`: Adds src to dest. Updates Z, C, N, V.\n• `SUB dest, src`: Subtracts src from dest (dest - src). Updates Z, C, N, V.\n• `INC reg`: Increments reg by 1. Updates Z, N, V.\n• `DEC reg`: Decrements reg by 1. Sets Z=1 when counter hits 0.'
          },
          {
            title: '2. Logical Instructions',
            content: '• `AND dest, src`: Bitwise AND (masking).\n• `OR dest, src`: Bitwise OR (setting bits).\n• `XOR dest, src`: Bitwise XOR (toggling / zeroing).\n• `NOT reg`: Bitwise invert all 8 bits.'
          }
        ]
      },
      diagramType: 'full_adder',
      interactiveDemoType: 'alu_arithmetic',
      workedExamples: [
        {
          title: 'Tracing Arithmetic Sequence in CoreLab',
          problem: 'Trace register values and flags for:\nMOV R0, 18\nMOV R1, 24\nADD R0, R1\nSUB R1, 30',
          steps: [
            'After MOV R0, 18: R0 = 18.',
            'After MOV R1, 24: R1 = 24.',
            'ADD R0, R1: R0 = 18 + 24 = 42 (0x2A). Flags: Z=0, C=0, N=0, V=0.',
            'SUB R1, 30: R1 = 24 - 30 = -6 = 250 (0xFA). Flags: Z=0, C=1 (borrow), N=1 (bit 7=1), V=0.'
          ],
          solution: 'Final state: R0 = 42, R1 = 250 (-6). Flags: C=1, N=1.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Arithmetic operations overwrite the destination register with the result.',
          'Status flags (Z, C, N, V) update deterministically on every ALU instruction.',
          'DEC is ideal for loop counter decrements because it triggers Z=1 upon hitting zero.'
        ],
        terminology: [
          { term: 'Destructive Operation', definition: 'An instruction format where the destination register\'s previous contents are replaced by the result.' }
        ]
      },
      quiz: [
        {
          question: 'What is the value of R0 after executing `MOV R0, 5` followed by `DEC R0`?',
          options: ['4', '5', '6', '0'],
          correctAnswerIndex: 0,
          explanation: 'DEC decrements the register contents by 1: 5 - 1 = 4.'
        }
      ]
    },
    {
      id: 'mod-04-les-07',
      moduleId: 'mod-04',
      lessonNumber: 7,
      title: 'Addressing Modes',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand what addressing modes are and why processors need multiple modes.',
        'Analyze the 4 core addressing modes in CoreLab: Immediate, Register, Direct, and Register Indirect.',
        'Calculate Effective Addresses (EA) for memory access.'
      ],
      theory: {
        introduction: 'An addressing mode specifies how the CPU calculates the Effective Address (EA) of an operand—whether it is embedded in the instruction, stored in a register, or located in memory.',
        sections: [
          {
            title: '1. The Four CoreLab Addressing Modes',
            content: '1. Immediate Addressing (`MOV R0, 18`): The operand value is part of the instruction itself in ROM. Fastest operand access.\n2. Register Addressing (`ADD R0, R1`): Operands reside in CPU registers. Single-cycle zero-latency access.\n3. Direct Memory Addressing (`LOAD R0, [50]`): The instruction contains the exact memory address (50) in brackets. EA = 50.\n4. Register Indirect Addressing (`LOAD R0, [R2]`): The register R2 holds a pointer to the memory location! EA = contents of R2. Essential for traversing arrays and strings.'
          }
        ]
      },
      diagramType: 'instruction_format',
      interactiveDemoType: 'logic_masking',
      workedExamples: [
          {
            title: 'Array Traversal with Register Indirect Addressing',
            problem: 'Show how `LOAD R0, [R2]` followed by `INC R2` can read consecutive elements of an array stored in RAM starting at address 0x20.',
          steps: [
            'Initialize pointer: `MOV R2, 0x20` (R2 points to array base).',
            'Element 0: `LOAD R0, [R2]` reads RAM[0x20] into R0.',
            'Advance pointer: `INC R2` increments R2 to 0x21.',
            'Element 1: `LOAD R0, [R2]` reads RAM[0x21] into R0.'
          ],
          solution: 'Register indirect addressing enables looping through memory structures without hardcoding addresses.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Immediate = value in code; Register = value in register.',
          'Direct = address in code; Register Indirect = address in register (pointer).',
          'Pointers are fundamental to data structures and are implemented via register indirect addressing.'
        ],
        terminology: [
          { term: 'Addressing Mode', definition: 'The rule or method used by an instruction to calculate the effective memory address or operand location.' },
          { term: 'Effective Address (EA)', definition: 'The actual physical memory address generated to access an operand.' }
        ]
      },
      quiz: [
        {
          question: 'Which addressing mode is used in the instruction `LOAD R0, [R1]`?',
          options: [
            'Register Indirect Addressing',
            'Immediate Addressing',
            'Direct Memory Addressing',
            'Relative Branch Addressing'
          ],
          correctAnswerIndex: 0,
          explanation: 'Because register R1 holds the pointer address enclosed in brackets `[R1]`, this is Register Indirect addressing.'
        }
      ]
    },
    {
      id: 'mod-04-les-08',
      moduleId: 'mod-04',
      lessonNumber: 8,
      title: 'Instruction Sequencing',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the default sequential program execution mechanism.',
        'Trace the role of the Program Counter (PC) in advancing sequential execution.',
        'Explain what happens during the HALT instruction.'
      ],
      theory: {
        introduction: 'Under normal execution, computers advance linearly through code: instruction n is followed by instruction n+1. This sequential discipline is maintained by the synchronous Program Counter incrementer.',
        sections: [
          {
            title: '1. Sequential Stepping',
            content: 'During T0 (FETCH), the Program Counter (PC) drives its current address to ROM. On the trailing clock edge of T0, the internal incrementer pulses `PC ← PC + 1`. This ensures that when the current instruction finishes at T4, the PC is already pointing to the next instruction in memory.'
          },
          {
            title: '2. HALT Instruction (0xFF)',
            content: 'When the CPU decodes `HALT`, the Control Unit disables the master clock gating lines. The PC stops incrementing, all bus drivers enter high-impedance standby, and the processor remains static until reset.'
          }
        ]
      },
      diagramType: 'fetch_decode_execute',
      interactiveDemoType: 'stack_operations',
      workedExamples: [
        {
          title: 'Tracking PC during Sequential Execution',
          problem: 'Given instructions at addresses 0x00: MOV R0, 5; 0x01: INC R0; 0x02: HALT. What is the value of PC during each stage?',
          steps: [
            'At start: PC = 0x00.',
            'During fetch of 0x00: PC increments to 0x01.',
            'During fetch of 0x01: PC increments to 0x02.',
            'During fetch of 0x02: PC increments to 0x03.',
            'HALT stops execution. Final PC = 0x03.'
          ],
          solution: 'PC increments during fetch so it is always ahead of execution.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Sequential execution is driven by PC auto-incrementing during T0.',
          'HALT shuts down clock gating to freeze execution state.',
          'Linear flow is altered only by branch and jump instructions.'
        ],
        terminology: [
          { term: 'Sequential Execution', definition: 'The execution of instructions in the consecutive order of their storage in memory addresses.' }
        ]
      },
      quiz: [
        {
          question: 'What occurs when the CPU decodes the `HALT` instruction?',
          options: [
            'The processor stops fetching instructions and freezes state until reset',
            'The computer deletes the operating system',
            'RAM contents are randomly erased',
            'The clock speed increases to maximum'
          ],
          correctAnswerIndex: 0,
          explanation: 'HALT stops the clock sequencer and instruction fetching, terminating program execution.'
        }
      ]
    },
    {
      id: 'mod-04-les-09',
      moduleId: 'mod-04',
      lessonNumber: 9,
      title: 'Branching and Conditional Execution',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand how branching breaks linear sequential execution to implement if-statements and loops.',
        'Distinguish between unconditional jumps (JMP) and conditional jumps (JZ, JNZ).',
        'Analyze how condition flags govern the parallel load of target addresses into PC.'
      ],
      theory: {
        introduction: 'Conditional branching is what makes computers intelligent. Without branching, computers would be mere calculators following rigid, unalterable scripts. Branching enables algorithms to make decisions based on data.',
        sections: [
          {
            title: '1. Unconditional vs Conditional Branching',
            content: '• `JMP target`: Unconditional Jump. The multiplexer unconditionally overwrites PC with the target address: `PC ← target`.\n• `JZ target`: Jump if Zero. If Zero Flag Z = 1, `PC ← target`. If Z = 0, the branch is NOT taken and execution continues sequentially with PC+1!\n• `JNZ target`: Jump if Not Zero. If Z = 0, `PC ← target`. If Z = 1, continues sequentially.'
          }
        ]
      },
      diagramType: 'fetch_decode_execute',
      workedExamples: [
        {
          title: 'Tracing a Loop with JNZ',
          problem: 'Trace the number of times this loop executes:\nMOV R0, 3\nloop:\nDEC R0\nJNZ loop\nHALT',
          steps: [
            'Iteration 1: R0 = 3. DEC R0 → R0 = 2. Z = 0. JNZ takes branch back to `loop`!',
            'Iteration 2: R0 = 2. DEC R0 → R0 = 1. Z = 0. JNZ takes branch back to `loop`!',
            'Iteration 3: R0 = 1. DEC R0 → R0 = 0. Z = 1! JNZ does NOT take branch!',
            'Advances to HALT.'
          ],
          solution: 'Loop executes 3 times until R0 decrements to 0, asserting Z=1 to exit.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Branching overwrites PC with a new target address.',
          'JZ and JNZ evaluate the Zero flag (Z) to choose between jumping or continuing linearly.',
          'High-level `while` and `for` loops compile down to DEC and JNZ instructions.'
        ],
        terminology: [
          { term: 'Branch Taken', definition: 'When the branch condition is satisfied and PC is overwritten with the target jump address.' },
          { term: 'Branch Not Taken (Fall-through)', definition: 'When the condition fails and execution continues sequentially to the next instruction.' }
        ]
      },
      quiz: [
        {
          question: 'If the Zero flag Z = 0, what does the instruction `JZ 0x10` do?',
          options: [
            'Does NOT jump; falls through sequentially to the next instruction',
            'Jumps to address 0x10 immediately',
            'Resets the processor',
            'Halts execution'
          ],
          correctAnswerIndex: 0,
          explanation: 'JZ jumps only if Z = 1. Since Z = 0, the branch is not taken and execution falls through.'
        }
      ]
    },
    {
      id: 'mod-04-les-10',
      moduleId: 'mod-04',
      lessonNumber: 10,
      title: 'Writing and Tracing Assembly Programs',
      estimatedTime: '30 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Write complete, working assembly programs in the CoreLab 8-bit ISA.',
        'Trace full program execution across registers, RAM, flags, and cycles.',
        'Master the canonical reference program: Adding numbers, storing to memory, and halting.'
      ],
      theory: {
        introduction: 'Now we combine all assembly concepts into complete programs. Tracing an assembly program instruction-by-instruction while observing registers and RAM is the definitive way to master computer organisation.',
        sections: [
          {
            title: '1. The Canonical CoreLab Reference Program',
            content: 'Consider this canonical assembly program:\n```assembly\nMOV R0, 18     ; Load immediate 18 into R0\nMOV R1, 24     ; Load immediate 24 into R1\nADD R0, R1     ; Compute 18 + 24 = 42, store in R0\nSTORE [50], R0 ; Write sum 42 into Data RAM address 50\nLOAD R2, [50]  ; Read back stored byte from RAM[50] into R2\nHALT           ; Terminate execution\n```'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      workedExamples: [
        {
          title: 'Step-by-Step Program Trace',
          problem: 'Construct the execution trace table for the canonical reference program above.',
          steps: [
            'Step 1 (`MOV R0, 18`): R0 = 18, R1 = 0, R2 = 0, RAM[50] = 0, Flags = 0000',
            'Step 2 (`MOV R1, 24`): R0 = 18, R1 = 24, R2 = 0, RAM[50] = 0, Flags = 0000',
            'Step 3 (`ADD R0, R1`): R0 = 42 (0x2A), R1 = 24, R2 = 0, RAM[50] = 0, Flags = 0000',
            'Step 4 (`STORE [50], R0`): R0 = 42, R1 = 24, R2 = 0, RAM[50] = 42, Flags = 0000',
            'Step 5 (`LOAD R2, [50]`): R0 = 42, R1 = 24, R2 = 42, RAM[50] = 42, Flags = 0000',
            'Step 6 (`HALT`): Processor halts cleanly.'
          ],
          solution: 'Final state: R0 = 42, R1 = 24, R2 = 42, RAM[50] = 42.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Assembly programs combine data transfer, computation, and memory storage.',
          'Tracing register and memory state changes step-by-step verifies program correctness.',
          'You can experiment with this exact program in the CoreLab Advanced Simulator!'
        ],
        terminology: [
          { term: 'Execution Trace', definition: 'A step-by-step chronological record of register contents, memory values, and status flags as a program executes.' }
        ]
      },
      quiz: [
        {
          question: 'In the reference program, what value does register R2 hold after `LOAD R2, [50]` completes?',
          options: ['42', '18', '24', '50'],
          correctAnswerIndex: 0,
          explanation: 'R0 held 42, which was stored into RAM[50]. Loading from RAM[50] brings 42 into R2.'
        }
      ]
    }
  ]
};
