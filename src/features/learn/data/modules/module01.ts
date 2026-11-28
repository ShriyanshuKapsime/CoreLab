import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_01: CurriculumModule = {
  id: 'mod-01',
  number: 1,
  title: 'Computer Fundamentals',
  subtitle: 'Foundations of Computer Organisation & Architecture',
  description: 'Explore the core principles governing digital computers: distinguishing architecture from organisation, functional block breakdowns, CPU subsystems, bus topologies, and clock timing.',
  difficulty: 'Beginner',
  estimatedHours: '2.5 Hours',
  lessons: [
    {
      id: 'mod-01-les-01',
      moduleId: 'mod-01',
      lessonNumber: 1,
      title: 'Introduction to Computer Organisation and Architecture',
      estimatedTime: '15 mins',
      difficulty: 'Beginner',
      objectives: [
        'Understand the historical evolution of modern computing systems from mechanical calculators to stored-program digital computers.',
        'Define the fundamental concepts of computing: computation, state, memory, and control.',
        'Distinguish between the hardware implementation layers and the programmer software abstraction.'
      ],
      theory: {
        introduction: 'A modern digital computer is an electronic, stored-program information processing machine designed to execute sequences of mathematical and logical instructions at high speed without human intervention.',
        sections: [
          {
            title: '1. The Stored-Program Computing Paradigm',
            content: 'Prior to the 1940s, calculating machines were fixed-function or required manual physical rewiring (patch cords and switches) to alter the task being performed. The monumental breakthrough credited to John von Neumann, J. Presper Eckert, and John Mauchly was the Stored-Program Concept: encoding program instructions in numeric form and storing them in the very same addressable memory substrate as the data they manipulate.',
            keyPoints: [
              'Instructions and data reside together in electronic memory as binary words.',
              'The processor automatically fetches instructions sequentially unless directed otherwise by control flow branches.',
              'Programs can manipulate instructions as data, laying the foundation for compilers, operating systems, and dynamic loaders.'
            ]
          },
          {
            title: '2. Hierarchical Levels of Abstraction',
            content: 'Computer scientists manage the incomprehensible complexity of billions of transistors through rigid hierarchical abstractions: Software Application → High-Level Language (C/Rust) → Assembly Language → Instruction Set Architecture (ISA) → Microarchitecture / Datapath → Digital Logic Gates → Transistors / Silicon Physics.',
            callout: {
              type: 'note',
              title: 'Academic Perspective',
              text: 'The Instruction Set Architecture (ISA) forms the sacred contract between software developers and hardware designers. Programs compiled to an ISA execute correctly on any compliant microarchitectural implementation.'
            }
          }
        ]
      },
      diagramType: 'harvard_vs_von_neumann',
      interactiveDemoType: 'binary_converter',
      workedExamples: [
        {
          title: 'Identifying Hardware vs Architecture Roles',
          problem: 'Determine whether adding a hardware cache, doubling bus width from 8 to 16 bits, or adding a new Multiply instruction (MUL) is an architectural or organizational change.',
          steps: [
            'Architectural changes alter the machine state visible to the assembly programmer or compiler.',
            'Adding a new MUL instruction introduces a new opcode, instruction format, and assembly mnemonic: ARCHITECTURAL.',
            'Adding a cache changes performance and latency, but preserves existing assembly instructions and register contents: ORGANISATIONAL.',
            'Doubling internal bus width while preserving 8-bit instruction semantics is a microarchitectural choice: ORGANISATIONAL.'
          ],
          solution: 'MUL instruction is Architectural; Cache addition and internal bus widening are Organisational.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The stored-program concept treats executable instructions as binary numbers in addressable memory.',
          'Abstraction barriers allow software engineers to write software without worrying about silicon lithography.',
          'CoreLab models an 8-bit computer system bridging the gap between high-level logic and physical circuit registers.'
        ],
        terminology: [
          { term: 'Stored-Program Concept', definition: 'Architecture where instruction code and runtime data share addressable electronic memory.' },
          { term: 'Instruction Set Architecture (ISA)', definition: 'The programmer-visible specification of opcodes, registers, and memory addressing.' },
          { term: 'Microarchitecture', definition: 'The specific hardware datapath, pipeline, and circuit implementation of an ISA.' }
        ]
      },
      quiz: [
        {
          question: 'What is the primary defining characteristic of a stored-program computer?',
          options: [
            'Instructions and data are both stored in addressable binary memory',
            'Hardware must be physically rewired for every new algorithm',
            'Programs can only be written in interpreted languages',
            'Floating-point arithmetic is mandatory in hardware'
          ],
          correctAnswerIndex: 0,
          explanation: 'In a stored-program computer, instructions and data are encoded as binary numbers and stored in electronically addressable memory.'
        },
        {
          question: 'Which of the following is an example of an architectural attribute?',
          options: [
            'The clock frequency of the processor crystal oscillator',
            'The number and width of programmer-accessible general-purpose registers',
            'The specific nanometer gate fabrication process',
            'The length of cooling copper heat pipes'
          ],
          correctAnswerIndex: 1,
          explanation: 'Register width and count are directly visible to programmers and compilers, making them architectural attributes.'
        }
      ]
    },
    {
      id: 'mod-01-les-02',
      moduleId: 'mod-01',
      lessonNumber: 2,
      title: 'Computer Architecture vs Computer Organisation',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Clearly differentiate between Computer Architecture (ISA specification) and Computer Organisation (microarchitecture implementation).',
        'Analyze historical examples such as the IBM System/360 and Intel x86 family.',
        'Understand why multiple distinct hardware organisations can implement the identical software architecture.'
      ],
      theory: {
        introduction: 'The distinction between Architecture and Organisation is one of the most critical principles in computer engineering. Architecture defines WHAT a computer does from the software viewpoint; Organisation defines HOW the hardware physically accomplishes it.',
        sections: [
          {
            title: '1. Defining Computer Architecture',
            content: 'Architecture refers to those attributes of a computing system that are visible to the programmer—or put differently, those attributes that have a direct impact on the logical execution of a program. This encompasses the Instruction Set Architecture (ISA), bit widths of datatypes, addressing modes, and register file layout.',
            keyPoints: [
              'Instruction formats, opcodes, and operand addressing modes.',
              'Register structure: count, size, and designated special-purpose roles (PC, SP, Flags).',
              'Memory addressing techniques: byte vs word addressable, alignment constraints.'
            ]
          },
          {
            title: '2. Defining Computer Organisation',
            content: 'Organisation refers to the operational units and their interconnections that realize the architectural specifications. Two machines with identical ISAs can have completely different organisations: one may use a single shared 8-bit bus while another utilizes pipelined superscalar execution with out-of-order execution units.',
            comparisonTable: {
              headers: ['Aspect', 'Computer Architecture', 'Computer Organisation'],
              rows: [
                ['Perspective', 'Programmer / Compiler Writer', 'Hardware Logic & Circuit Designer'],
                ['Focus', 'What operations the machine can perform', 'How physical circuits execute those operations'],
                ['Key Attributes', 'ISA, Opcodes, Registers, Addressing Modes', 'Control signals, Bus widths, Caches, ALU circuits'],
                ['Lifetime', 'Remains stable across decades (e.g., x86, ARM)', 'Evolves constantly with new silicon designs']
              ]
            }
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Architectural Compatibility Check',
          problem: 'An assembly program written for an Intel 8086 processor from 1978 is executed on a modern 2026 Intel Core i9 processor. Explain why it executes correctly despite vastly different physical hardware.',
          steps: [
            'The 8086 and Core i9 both implement the x86 Instruction Set Architecture (Architecture).',
            'The Core i9 microarchitecture (Organisation) contains branch predictors, 32nm FinFET transistors, multi-level caches, and 14-stage pipelines.',
            'Because the Core i9 faithfully honors the 8086 opcode semantics and register behavior, the software runs seamlessly despite the astronomical hardware evolution.'
          ],
          solution: 'Software compatibility depends on preserving the Architecture (ISA), regardless of changes to the underlying Organisation.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Architecture is the programmer contract; Organisation is the physical silicon implementation.',
          'A single architecture can have dozens of different hardware organisations optimized for cost, battery power, or maximum server throughput.',
          'In CoreLab, our 8-bit Harvard datapath is the Organisation that executes the custom CoreLab 8-bit ISA.'
        ],
        terminology: [
          { term: 'Backward Compatibility', definition: 'The ability of newer hardware organisations to execute legacy binary code written for earlier processors without modification.' },
          { term: 'Datapath', definition: 'The physical collection of registers, ALUs, buses, and multiplexers that perform data processing operations.' }
        ]
      },
      quiz: [
        {
          question: 'Which of the following is considered a Computer Organisation attribute rather than an Architectural attribute?',
          options: [
            'The presence and size of an L1 data cache',
            'The opcode binary format for the ADD instruction',
            'The number of general-purpose registers accessible in assembly',
            'The signed two\'s complement overflow rule'
          ],
          correctAnswerIndex: 0,
          explanation: 'Cache memory is transparent to the logical execution of program instructions and does not change the assembly instruction set, making it an organisational feature.'
        }
      ]
    },
    {
      id: 'mod-01-les-03',
      moduleId: 'mod-01',
      lessonNumber: 3,
      title: 'Functional Units of a Computer',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Identify the five classical functional units: Input, Memory, ALU, Control Unit, and Output.',
        'Understand data and control signal exchanges between functional units.',
        'Compare Von Neumann (unified memory) with Harvard (separate memory) architectures.'
      ],
      theory: {
        introduction: 'Despite the immense diversity of modern computational devices, almost all general-purpose digital computers share five canonical functional subsystems defined in classical computer engineering.',
        sections: [
          {
            title: '1. The Five Classical Functional Units',
            content: 'The five classical functional blocks are:\n1. Input Unit: Captures external signals or user input into digital representations.\n2. Memory Unit: Stores machine instructions and runtime variable data.\n3. Arithmetic and Logic Unit (ALU): Executes arithmetic operations and bitwise evaluations.\n4. Control Unit (CU): Decodes instructions and generates timing control signals.\n5. Output Unit: Communicates computational results to the external world.',
            keyPoints: [
              'ALU + Control Unit are collectively termed the Central Processing Unit (CPU).',
              'The Memory Unit connects to the CPU via Address, Data, and Control buses.'
            ]
          },
          {
            title: '2. Von Neumann vs Harvard Architecture',
            content: 'In a Von Neumann computer, instructions and data share a single physical memory and bus system. In a Harvard computer, Instruction Memory (ROM) and Data Memory (RAM) have completely separate address spaces, memory chips, and buses.',
            callout: {
              type: 'corelab',
              title: 'CoreLab Harvard Implementation',
              text: 'CoreLab uses a pure Harvard Architecture: 256-word Instruction ROM accessed via the Instruction Bus, and 256-byte Data RAM accessed via the MAR/MDR Data Bus. This allows simultaneous instruction fetching and memory data transfers!'
            }
          }
        ]
      },
      diagramType: 'functional_units',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Memory Bus Contention Analysis',
          problem: 'A processor needs to fetch the instruction `LOAD R0, [50]` from memory address 0x04, and execute it by reading memory address 50. Compare the bus cycles needed in Von Neumann vs Harvard architectures.',
          steps: [
            'In Von Neumann Architecture: Cycle 1 fetches instruction opcode from address 0x04 via the shared bus. Cycle 2 fetches the operand address [50]. Cycle 3 uses the SAME bus to read data from address 50 into R0. (Requires 3 sequential bus accesses due to bus bottleneck).',
            'In Harvard Architecture: Cycle 1 fetches `LOAD R0, [50]` over the dedicated Instruction Bus. Cycle 2 fetches data from address 50 over the independent Data Bus while concurrently fetching the NEXT instruction on the Instruction Bus!'
          ],
          solution: 'Harvard architecture achieves higher instruction throughput by eliminating memory bus contention.'
        }
      ],
      summary: {
        keyTakeaways: [
          'All digital computers comprise Input, Output, Memory, ALU, and Control units.',
          'The Von Neumann architecture suffers from the Von Neumann Bottleneck due to a shared memory bus.',
          'Harvard architecture separates instruction and data memories to achieve conflict-free concurrent access.'
        ],
        terminology: [
          { term: 'Von Neumann Bottleneck', definition: 'Throughput limitation caused by sharing a single physical bus between instruction fetching and data memory access.' },
          { term: 'Harvard Architecture', definition: 'Computer architecture with physically separate storage and signal pathways for instructions and data.' }
        ]
      },
      quiz: [
        {
          question: 'What is the principal advantage of Harvard Architecture over Von Neumann Architecture?',
          options: [
            'Instructions and data can be accessed simultaneously over separate physical buses',
            'It eliminates the need for an Arithmetic Logic Unit',
            'Programs can modify their own executable code on the fly',
            'It requires half as many address pins on the CPU chip'
          ],
          correctAnswerIndex: 0,
          explanation: 'Separate buses allow the CPU to fetch the next instruction from ROM while reading or writing Data RAM at the same time.'
        }
      ]
    },
    {
      id: 'mod-01-les-04',
      moduleId: 'mod-01',
      lessonNumber: 4,
      title: 'Central Processing Unit (CPU)',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Understand the role of the CPU as the primary execution engine of a computer.',
        'Trace the internal structure of a processor: Datapath vs Control logic.',
        'Analyze how CPU clock frequency and instructions per cycle govern performance.'
      ],
      theory: {
        introduction: 'The Central Processing Unit (CPU) is the electronic brain of the computer system. It fetches instructions from memory, interprets their semantic meaning, and manipulates electronic charge across registers and arithmetic logic gates to execute the desired calculation.',
        sections: [
          {
            title: '1. Major Internal Subsystems of the CPU',
            content: 'Internally, the CPU is divided into two cooperative halves: the Datapath and the Control Unit.\n- Datapath: The physical network of registers (PC, IR, ACC, R0–R3), arithmetic logic gates (ALU), and internal buses that perform the actual calculations and data transfers.\n- Control Unit: The master sequencer and opcode decoder that generates electrical control line assertions at each clock edge to coordinate the datapath.'
          },
          {
            title: '2. CPU Registers: The Apex of Memory',
            content: 'Registers are tiny, ultra-fast electronic storage locations built directly into the silicon core of the CPU. Operating at the full clock speed of the processor (often sub-nanosecond access times), registers hold operands currently in use, intermediate arithmetic sums, and crucial pointer addresses.'
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Calculating CPU Execution Time',
          problem: 'A program executes 1,000 instructions on a CPU running at a clock frequency of 2 GHz (2 × 10⁹ cycles/sec). The average Cycles Per Instruction (CPI) is 1.5. Calculate the total CPU execution time.',
          steps: [
            'Total Clock Cycles = Instruction Count × CPI = 1,000 × 1.5 = 1,500 cycles.',
            'Clock Period (T) = 1 / Frequency = 1 / (2 × 10⁹ s⁻¹) = 0.5 × 10⁻⁹ s = 0.5 ns.',
            'Execution Time = Total Clock Cycles × Clock Period = 1,500 × 0.5 ns = 750 ns.'
          ],
          solution: 'Total CPU execution time is 750 nanoseconds (0.75 microseconds).'
        }
      ],
      summary: {
        keyTakeaways: [
          'The CPU is partitioned into Datapath (computational plumbing) and Control Unit (conductor).',
          'Registers provide single-cycle operand storage right at the inputs to the ALU.',
          'CPU execution time depends on Instruction Count, Cycles Per Instruction (CPI), and Clock Cycle Time.'
        ],
        terminology: [
          { term: 'Datapath', definition: 'Registers, ALUs, and interconnects that carry out data processing operations.' },
          { term: 'Clock Period', definition: 'The duration of one full clock cycle pulse (T = 1 / frequency).' }
        ]
      },
      quiz: [
        {
          question: 'Which CPU subsystem is responsible for decoding opcodes and activating register write-enable lines?',
          options: [
            'The Control Unit',
            'The Arithmetic Logic Unit',
            'The Memory Address Register',
            'The Input Multiplexer'
          ],
          correctAnswerIndex: 0,
          explanation: 'The Control Unit translates opcode bits into timed electrical control signals that govern the datapath.'
        }
      ]
    },
    {
      id: 'mod-01-les-05',
      moduleId: 'mod-01',
      lessonNumber: 5,
      title: 'ALU, Control Unit and Register Organisation',
      estimatedTime: '25 mins',
      difficulty: 'Beginner',
      objectives: [
        'Examine how the ALU, Control Unit, and Register File cooperate during instruction cycles.',
        'Distinguish between General-Purpose Registers and Special-Purpose Registers.',
        'Trace the role of Status Flags in linking ALU computations to Control Unit branching decisions.'
      ],
      theory: {
        introduction: 'The triumvirate of processor architecture consists of the Arithmetic Logic Unit, the Register File, and the Control Unit. Understanding how data circulates between registers, through the ALU, and back under Control Unit guidance is the key to mastering computer organisation.',
        sections: [
          {
            title: '1. Register File Taxonomy',
            content: 'Processors employ two fundamental categories of registers:\n- General-Purpose Registers (GPRs): Directly addressable by assembly programmers (e.g., R0, R1, R2, R3, ACC in CoreLab). They hold numbers, pointers, and calculation results.\n- Special-Purpose Registers (SPRs): Dedicated to specific hardware tasks. Examples include:\n  • Program Counter (PC): Points to the address of the next instruction to fetch.\n  • Instruction Register (IR): Holds the fetched instruction word during decoding.\n  • Memory Address Register (MAR): Holds the address directed to Data RAM.\n  • Memory Data Register (MDR): Buffers data moving into or out of Data RAM.'
          },
          {
            title: '2. The Status Flags Feedback Loop',
            content: 'When the ALU executes an operation, it evaluates mathematical properties of the result and sets or clears single-bit flip-flops in the Status Register:\n• Zero (Z): Result equals zero.\n• Carry (C): Unsigned addition exceeded 8 bits or subtraction required a borrow.\n• Negative (N): Bit 7 of the result is 1.\n• Overflow (V): Signed two\'s complement overflow occurred.\nThese condition flags feed directly into the Control Unit multiplexer, enabling conditional branching (JZ, JNZ).'
          }
        ]
      },
      diagramType: 'register_file',
      interactiveDemoType: 'alu_arithmetic',
      workedExamples: [
        {
          title: 'Condition Flag Evaluation',
          problem: 'Register R0 holds 0x05 (5) and R1 holds 0x05 (5). The instruction `SUB R0, R1` is executed. Determine the new value of R0 and the state of the Zero (Z) and Negative (N) flags.',
          steps: [
            'Calculation: 5 - 5 = 0 (binary 0000 0000).',
            'Result 0x00 is written into destination register R0.',
            'Zero Flag check: Result is 0x00, so Zero Flag (Z) sets to 1 (True).',
            'Negative Flag check: Bit 7 is 0, so Negative Flag (N) clears to 0 (False).'
          ],
          solution: 'R0 = 0x00, Z = 1, N = 0. The subsequent instruction `JZ target` would take the branch!'
        }
      ],
      summary: {
        keyTakeaways: [
          'GPRs are multi-use registers accessible by assembly code; SPRs are hardware-dedicated.',
          'The ALU is combinational; its results are latched into registers on clock edges.',
          'Condition flags bridge the ALU and Control Unit, enabling software decisions and loops.'
        ],
        terminology: [
          { term: 'Condition Code Register (CCR)', definition: 'Hardware register containing status flags (Z, C, N, V) updated by ALU instructions.' },
          { term: 'Instruction Register (IR)', definition: 'Hardware latch that captures and holds the fetched machine instruction word.' }
        ]
      },
      quiz: [
        {
          question: 'If the result of an arithmetic operation is exactly zero, which status flag is asserted?',
          options: [
            'Zero Flag (Z = 1)',
            'Carry Flag (C = 1)',
            'Negative Flag (N = 1)',
            'Overflow Flag (V = 1)'
          ],
          correctAnswerIndex: 0,
          explanation: 'The Zero Flag (Z) asserts to 1 whenever the ALU result is exactly 0x00 across all bits.'
        }
      ]
    },
    {
      id: 'mod-01-les-06',
      moduleId: 'mod-01',
      lessonNumber: 6,
      title: 'System Bus and Interconnection Structures',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Define a bus and analyze the three fundamental bus categories: Address, Data, and Control.',
        'Understand bus width and its impact on addressable memory space and data throughput.',
        'Explain Tri-State (three-state) buffer logic and how it prevents catastrophic bus contention.'
      ],
      theory: {
        introduction: 'A computer cannot function as isolated components; circuits must exchange digital words. A bus is a shared communication pathway consisting of parallel conductors (copper traces on a printed circuit board or silicon wires on a chip) to which multiple functional devices connect.',
        sections: [
          {
            title: '1. The Tripartite Bus Architecture',
            content: 'System buses are classified into three functional groups:\n1. Address Bus: Unidirectional lines driven by the CPU to select a specific memory cell or I/O port. If a bus has k address lines, the CPU can address 2ᵏ distinct memory locations.\n2. Data Bus: Bidirectional lines that transport the actual information words between the CPU, memory, and peripherals. Bus width determines how many bits can transfer in one cycle.\n3. Control Bus: Manages timing and access to address and data lines, transmitting read/write signals (MEM_RD, MEM_WR) and clock pulses.'
          },
          {
            title: '2. Tri-State Logic and Bus Contention',
            content: 'If two digital outputs are connected to the same copper wire and one drives HIGH (5V) while the other drives LOW (0V), a direct short circuit occurs, destroying the chips. To solve this, all bus interfaces use Tri-State Buffers capable of three electrical states: Logic 0, Logic 1, and High-Impedance (High-Z). In High-Z, the chip electrically disconnects from the wire, allowing another device to drive the bus without interference.'
          }
        ]
      },
      diagramType: 'functional_units',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Address Bus Memory Capacity Calculation',
          problem: 'CoreLab has an 8-bit Address Bus. What is the maximum number of addressable memory bytes? If the address bus were upgraded to 16 bits, how many bytes could be addressed?',
          steps: [
            'For an 8-bit address bus: 2⁸ = 256 addressable byte locations (addresses 0x00 to 0xFF).',
            'For a 16-bit address bus: 2¹⁶ = 65,536 addressable locations = 64 Kilobytes (KB).',
            'For a 32-bit address bus: 2³² = 4,294,967,296 locations = 4 Gigabytes (GB).'
          ],
          solution: 'An 8-bit bus addresses 256 bytes; a 16-bit bus addresses 64 KB.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The three core bus types are Address (unidirectional), Data (bidirectional), and Control (timing/command).',
          'Address bus width determines maximum addressable memory capacity (2ᵏ bytes).',
          'Tri-state logic (High-Z) allows multiple devices to share copper wires safely without bus contention.'
        ],
        terminology: [
          { term: 'High-Impedance State (High-Z)', definition: 'An open-circuit electrical state where a chip disconnects from a shared bus wire.' },
          { term: 'Bus Contention', definition: 'Hazardous hardware fault occurring when two devices attempt to drive a shared bus simultaneously with opposing logic levels.' }
        ]
      },
      quiz: [
        {
          question: 'What is the electrical role of the High-Impedance (High-Z) state in bus transceivers?',
          options: [
            'Electrically disconnects inactive devices from shared bus lines to avoid contention',
            'Increases the voltage to speed up signal propagation',
            'Inverts all data bits to perform two\'s complement',
            'Acts as a backup battery for volatile memory'
          ],
          correctAnswerIndex: 0,
          explanation: 'In High-Z state, a device presents very high resistance, effectively disconnecting itself from the copper wire so other devices can drive it.'
        }
      ]
    },
    {
      id: 'mod-01-les-07',
      moduleId: 'mod-01',
      lessonNumber: 7,
      title: 'Clock, Clock Cycles and Performance',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Understand how quartz crystal oscillators generate the master CPU clock.',
        'Define clock period (T), clock frequency (f), and propagation delay.',
        'Analyze processor performance using the fundamental iron law: Time = IC × CPI × T.'
      ],
      theory: {
        introduction: 'Digital processors are synchronous sequential machines. They do not execute calculations continuously like analog circuits; instead, they step forward in discrete, rhythmic beats governed by a master electronic clock signal.',
        sections: [
          {
            title: '1. The Master Clock Signal',
            content: 'A quartz crystal oscillator generates a continuous square-wave voltage signal alternating between 0V (Logic 0) and 5V (Logic 1). The time taken for one full repetitive waveform is the Clock Period (T). The number of cycles completed per second is the Clock Frequency (f), measured in Hertz (Hz).\nFormula: f = 1 / T.'
          },
          {
            title: '2. The Iron Law of Processor Performance',
            content: 'The total time required to execute a software program is determined by three interacting factors:\nCPU Time = Instruction Count (IC) × Cycles Per Instruction (CPI) × Clock Cycle Time (T)\nWhere:\n• Instruction Count: Governed by the algorithm, high-level code, and compiler efficiency.\n• CPI: Governed by the processor microarchitecture, datapath, and instruction pipeline.\n• Clock Period (T): Governed by silicon technology, gate propagation delays, and circuit design.'
          }
        ]
      },
      diagramType: 'pipeline_stages',
      interactiveDemoType: 'clock_performance',
      workedExamples: [
        {
          title: 'Comparing Processor Architecture Performance',
          problem: 'Processor A has a clock rate of 1 GHz (T = 1.0 ns) and an average CPI of 2.0. Processor B has a clock rate of 2 GHz (T = 0.5 ns) and an average CPI of 5.0. For a benchmark program of 1,000,000 instructions, which processor is faster?',
          steps: [
            'Time for Processor A = 1,000,000 × 2.0 × 1.0 ns = 2,000,000 ns = 2.0 milliseconds.',
            'Time for Processor B = 1,000,000 × 5.0 × 0.5 ns = 2,500,000 ns = 2.5 milliseconds.',
            'Processor A completes the task in 2.0 ms, whereas Processor B requires 2.5 ms.'
          ],
          solution: 'Processor A is faster despite having half the clock frequency of Processor B, because its lower CPI outweighs the higher clock speed!'
        }
      ],
      summary: {
        keyTakeaways: [
          'Clock signals synchronize flip-flop state transitions across the CPU datapath.',
          'Clock frequency alone is not a valid benchmark for processor speed; CPI and ISA efficiency are equally important.',
          'In CoreLab, each instruction takes 1 to 5 machine cycles (T0 through T4) depending on addressing mode.'
        ],
        terminology: [
          { term: 'Clock Frequency', definition: 'The rate at which the master clock oscillates, measured in cycles per second (Hz).' },
          { term: 'Cycles Per Instruction (CPI)', definition: 'The average number of clock cycles required to execute a machine instruction.' }
        ]
      },
      quiz: [
        {
          question: 'If a CPU has a clock cycle time of 2 nanoseconds (2 × 10⁻⁹ s), what is its operating clock frequency?',
          options: [
            '500 MHz',
            '2 GHz',
            '100 MHz',
            '1 GHz'
          ],
          correctAnswerIndex: 0,
          explanation: 'f = 1 / T = 1 / (2 × 10⁻⁹ s) = 500,000,000 Hz = 500 MHz.'
        }
      ]
    }
  ]
};
