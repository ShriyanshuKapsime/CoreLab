import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_03: CurriculumModule = {
  id: 'mod-03',
  number: 3,
  title: 'CPU Architecture and Datapath',
  subtitle: 'Internal Datapath, Register Transfer & Bus Mechanics',
  description: 'Deep dive into CPU microarchitecture: single-bus datapath topologies, register transfer notation (RTL), micro-operations, bus contention, and memory interfaces (MAR/MDR).',
  difficulty: 'Intermediate',
  estimatedHours: '3.5 Hours',
  lessons: [
    {
      id: 'mod-03-les-01',
      moduleId: 'mod-03',
      lessonNumber: 1,
      title: 'Internal CPU Organisation',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Analyze the internal floorplan and block structure of an 8-bit CPU core.',
        'Trace the boundary between the execution datapath and the supervisory control unit.',
        'Understand how internal data buses interconnect storage latches and combinational functional units.'
      ],
      theory: {
        introduction: 'The internal organisation of a processor determines how physical transistors are grouped into functional blocks and interconnected by on-chip metal layers to execute machine code.',
        sections: [
          {
            title: '1. The Datapath Core vs Control Unit',
            content: 'The CPU contains two fundamentally distinct architectural halves:\n• Datapath: Consists of electronic storage elements (registers) and combinational logic operators (ALU, multiplexers, decoders) that manipulate and store data bits.\n• Control Unit: The master finite-state sequencer that interprets opcodes and activates control wires (Write-Enable, Output-Enable, ALU-Function) to orchestrate data movement.'
          },
          {
            title: '2. The Interconnect Fabric',
            content: 'Data cannot teleport between registers. In early and educational microprocessors, a Central Internal Data Bus serves as the universal highway connecting register outputs to ALU inputs and memory buffers.'
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Tracing CPU Subsystem Participation',
          problem: 'Identify which internal CPU components participate when executing an immediate load: `MOV R0, 18`.',
          steps: [
            'Instruction Memory (ROM) supplies the opcode byte and immediate operand 18 onto the bus.',
            'Instruction Register (IR) latches the instruction word.',
            'Control Unit decodes the opcode and asserts the register write enable line (R0_WR).',
            'Internal Bus transports the immediate constant 18 directly into General-Purpose Register R0.',
            'ALU remains idle in low-power standby during this pure data transfer.'
          ],
          solution: 'Active components: ROM, IR, Control Unit, Internal Bus, and R0. Inactive: ALU, MAR, MDR, RAM.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The CPU is cleanly partitioned into Datapath (plumbing) and Control Unit (orchestrator).',
          'Internal buses reduce point-to-point wiring from O(N²) to O(N).',
          'Not all CPU components participate in every instruction cycle.'
        ],
        terminology: [
          { term: 'Internal Bus', definition: 'A set of parallel electrical lines inside the CPU silicon chip used to transfer data words between internal registers.' },
          { term: 'Microarchitecture', definition: 'The specific hardware layout and pipeline implementation of an instruction set.' }
        ]
      },
      quiz: [
        {
          question: 'What is the primary role of the internal CPU datapath?',
          options: [
            'To store and perform operations on data bits under Control Unit direction',
            'To convert AC line voltage into DC power',
            'To compile C source code into machine binary',
            'To handle network socket connections'
          ],
          correctAnswerIndex: 0,
          explanation: 'The datapath comprises the registers, ALUs, buses, and multiplexers that actually process and hold data.'
        }
      ]
    },
    {
      id: 'mod-03-les-02',
      moduleId: 'mod-03',
      lessonNumber: 2,
      title: 'Register Organisation',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the electronic anatomy of an 8-bit register composed of D flip-flops.',
        'Analyze Clock Gating and Write Enable (WE) controls.',
        'Explain why registers are placed at the apex of the memory hierarchy.'
      ],
      theory: {
        introduction: 'Registers are the fastest and most precious storage in a computer. Built with bistable multi-transistor latches directly on the processor die, they can be read and written in a fraction of a single clock cycle.',
        sections: [
          {
            title: '1. Register Bit-Cell Construction',
            content: 'An 8-bit register consists of eight edge-triggered master-slave D-type flip-flops operating synchronously with the CPU clock. When the Write-Enable (WE) or Load-Enable (LE) signal is asserted, data presented at the D inputs latches into the internal cross-coupled gates on the clock transition edge. When WE is low, the register ignores all bus activity and retains its stored state indefinitely.'
          }
        ]
      },
      diagramType: 'register_file',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Register Access Latency Comparison',
          problem: 'Compare the access latency of an internal CPU register (0.5 ns), L1 cache (1.5 ns), main DRAM (60 ns), and SSD storage (100,000 ns). Calculate how many register operations can execute in the time taken for one DRAM access.',
          steps: [
            'Register access time = 0.5 ns.',
            'DRAM access time = 60 ns.',
            'Operations = 60 ns / 0.5 ns = 120 operations.'
          ],
          solution: 'The CPU can perform 120 register operations in the time it takes to read a single word from external main DRAM!'
        }
      ],
      summary: {
        keyTakeaways: [
          'Registers use D flip-flops to achieve sub-nanosecond access speeds.',
          'Write-Enable lines ensure registers only update when explicitly commanded.',
          'Keeping hot variables in registers is the single most effective software performance optimization.'
        ],
        terminology: [
          { term: 'D Flip-Flop', definition: 'A synchronous bistable electronic circuit capable of storing one binary bit (0 or 1).' },
          { term: 'Clock Gating', definition: 'A low-power circuit technique that disables clock pulses to inactive registers to prevent wasteful transistor switching.' }
        ]
      },
      quiz: [
        {
          question: 'Why do registers hold data without changing when their Write-Enable (WE) line is LOW?',
          options: [
            'Their internal bistable feedback loops circulate stored charge while inputs are disconnected',
            'They are continuously refreshed by external DRAM controllers',
            'Magnetic flux preserves the bits permanently',
            'Capacitors slowly discharge over several seconds'
          ],
          correctAnswerIndex: 0,
          explanation: 'Cross-coupled logic gates in a flip-flop maintain a stable bistable feedback state as long as power is applied.'
        }
      ]
    },
    {
      id: 'mod-03-les-03',
      moduleId: 'mod-03',
      lessonNumber: 3,
      title: 'General-Purpose and Special-Purpose Registers',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Catalog the complete register set of the CoreLab 8-bit processor.',
        'Distinguish programmer-visible GPRs (R0–R3, ACC) from hardware-controlled SPRs (PC, IR, MAR, MDR, FLAGS).',
        'Understand the specific hardware responsibilities of each register.'
      ],
      theory: {
        introduction: 'A processor contains two distinct classes of registers: General-Purpose Registers that software can freely read and modify, and Special-Purpose Registers that govern the internal execution machinery.',
        sections: [
          {
            title: '1. General-Purpose Registers (GPRs)',
            content: 'In CoreLab:\n• R0, R1, R2, R3: Four 8-bit scratchpad registers used for holding operands, loop counters, and calculation results.\n• Accumulator (ACC): Primary working register directly coupled to ALU Input MUX A for rapid math accumulation.'
          },
          {
            title: '2. Special-Purpose Registers (SPRs)',
            content: 'In CoreLab:\n• Program Counter (PC): 8-bit counter pointing to the ROM address of the next instruction to fetch.\n• Instruction Register (IR): Holds the fetched instruction word steady across execution cycles.\n• Memory Address Register (MAR): Holds the 8-bit physical address directed to Data RAM.\n• Memory Data Register (MDR): Buffers 8-bit data words moving to or from Data RAM.\n• Status Flags Register: Holds single-bit condition flags (Z, C, N, V).'
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Classifying Registers by Privilege and Access',
          problem: 'Can an assembly programmer write `MOV PC, 42` directly in standard assembly? How is PC modified instead?',
          steps: [
            'In standard ISAs, PC cannot be written directly like a general-purpose register.',
            'Instead, control-flow branch instructions such as `JMP 42`, `JZ target`, or `CALL subroutine` modify PC under strict hardware control.',
            'This architectural separation prevents accidental corruption of the program counter.'
          ],
          solution: 'PC is a special-purpose register modified via branch and jump instructions, not general data transfers.'
        }
      ],
      summary: {
        keyTakeaways: [
          'GPRs are multi-use and programmer-accessible; SPRs are dedicated to hardware execution control.',
          'CoreLab has 5 GPRs (R0–R3, ACC) and 5 SPRs (PC, IR, MAR, MDR, FLAGS).',
          'SPRs isolate external memory and timing from the CPU core.'
        ],
        terminology: [
          { term: 'General-Purpose Register (GPR)', definition: 'A CPU register that can be used for any arithmetic, logical, or data transfer purpose by assembly code.' },
          { term: 'Special-Purpose Register (SPR)', definition: 'A register dedicated to a specific hardware function such as instruction addressing or memory buffering.' }
        ]
      },
      quiz: [
        {
          question: 'Which register is responsible for holding the address of a Data RAM location being accessed during a LOAD instruction?',
          options: [
            'Memory Address Register (MAR)',
            'Memory Data Register (MDR)',
            'Instruction Register (IR)',
            'Program Counter (PC)'
          ],
          correctAnswerIndex: 0,
          explanation: 'MAR holds the address directed to Data RAM; MDR holds the actual data byte being transferred.'
        }
      ]
    },
    {
      id: 'mod-03-les-04',
      moduleId: 'mod-03',
      lessonNumber: 4,
      title: 'Arithmetic Logic Unit Architecture',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Explore the internal schematic of an 8-bit ALU core.',
        'Trace the role of Input Multiplexers (MUX A and MUX B) in selecting operand sources.',
        'Analyze how function select signals (S0-S3, M) configure the combinational logic.'
      ],
      theory: {
        introduction: 'The Arithmetic Logic Unit (ALU) is purely combinational logic: it contains no internal memory or clock. Its output stabilizes as soon as inputs arrive and propagate through its internal gates.',
        sections: [
          {
            title: '1. Input Multiplexing (MUX A and MUX B)',
            content: 'Before the ALU can compute, its two operand inputs must be supplied with the correct numbers:\n• MUX A selects between the Accumulator (ACC) and the Central Bus.\n• MUX B selects between General-Purpose Registers (R0–R3) and Immediate operand constants.\nThis multiplexing structure allows flexible combinations: Register-to-Register (ADD R0, R1), Register-Immediate (MOV R0, 18), or Accumulator math.'
          },
          {
            title: '2. ALU Function Select Lines',
            content: 'The Control Unit asserts 4 select lines S[3:0] and mode line M to command the ALU:\n• When M = 0 (Arithmetic Mode): S selects ADD, SUB, INC, DEC.\n• When M = 1 (Logic Mode): S selects AND, OR, XOR, NOT.'
          }
        ]
      },
      diagramType: 'full_adder',
      interactiveDemoType: 'alu_arithmetic',
      workedExamples: [
        {
          title: 'ALU Signal Propagation Timing',
          problem: 'If the input multiplexer has a propagation delay of 4 ns, the ALU adder has a delay of 19 ns, and the status flag detector has a delay of 3 ns, what is the minimum clock period required for an ALU instruction?',
          steps: [
            'Critical Path = MUX delay + ALU delay + Flag latch setup time.',
            'T_min = 4 ns + 19 ns + 3 ns = 26 ns.',
            'Maximum operating frequency = 1 / 26 ns = 38.46 MHz.'
          ],
          solution: 'The clock period cannot be shorter than 26 ns without causing race conditions and logic errors.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The ALU is combinational; inputs are routed via MUX A and MUX B.',
          'Function lines S[3:0] and mode line M govern the internal gate network.',
          'Propagation delay along the critical path determines maximum CPU clock speed.'
        ],
        terminology: [
          { term: 'Critical Path', definition: 'The longest electronic delay path through combinational gates that limits maximum clock frequency.' },
          { term: 'Multiplexer (MUX)', definition: 'A combinational circuit that selects one of several input signals and forwards it to a single output line.' }
        ]
      },
      quiz: [
        {
          question: 'What is the function of MUX A and MUX B in the CoreLab datapath?',
          options: [
            'To route the correct operand sources from registers or buses into the ALU inputs',
            'To convert parallel data into serial fiber-optic signals',
            'To step down the battery voltage for low-power sleep mode',
            'To calculate floating-point square roots'
          ],
          correctAnswerIndex: 0,
          explanation: 'Multiplexers select which register or bus supplies Operand A and Operand B to the ALU.'
        }
      ]
    },
    {
      id: 'mod-03-les-05',
      moduleId: 'mod-03',
      lessonNumber: 5,
      title: 'Control Unit and Control Signals',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the role of the Control Unit as the master micro-sequencer.',
        'Compare Hardwired Control Units with Microprogrammed Control Units.',
        'Trace control signal assertions (PC_INC, MAR_LE, MDR_OE, REG_WR) during instruction cycles.'
      ],
      theory: {
        introduction: 'If the datapath is the muscular system of the computer, the Control Unit is its nervous system. It generates the timed electrical pulses that open bus gates, latch flip-flops, and strobe memories.',
        sections: [
          {
            title: '1. Hardwired vs Microprogrammed Control',
            content: '• Hardwired Control: Constructed using combinational logic gates, decoders, and ring counters (PLA matrix). Extremely fast, but inflexible: changing the instruction set requires redesigning the physical silicon chip.\n• Microprogrammed Control: Uses a microcode ROM containing micro-instructions. Slower due to ROM lookup time, but highly flexible and easy to modify.'
          },
          {
            title: '2. T-State Sequencing',
            content: 'Each machine instruction is decomposed into discrete micro-step time intervals called T-States:\n• T0: FETCH — Program Counter drives Instruction Bus; instruction latches into IR; PC increments.\n• T1: DECODE — Opcode Decoder identifies instruction and operands.\n• T2: EXECUTE — ALU computes or memory address is transferred to MAR.\n• T3: MEMORY — Data RAM is read or written via MDR.\n• T4: WRITE-BACK — Final result is latched into destination register.'
          }
        ]
      },
      diagramType: 'fetch_decode_execute',
      workedExamples: [
        {
          title: 'Mapping Control Lines for `MOV R0, 18`',
          problem: 'List the active control signals asserted by the Control Unit during the execution of `MOV R0, 18`.',
          steps: [
            'T0 (Fetch): PC_OE = 1 (drive ROM address), IR_LE = 1 (latch opcode), PC_INC = 1 (advance counter).',
            'T1 (Decode): Opcode Decoder activates MOV_IMMEDIATE logic.',
            'T2 (Execute): ROM operand 18 driven onto internal bus: BUS_IMMED_OE = 1.',
            'T4 (Write-Back): R0_WR = 1 (latch byte 18 into register R0). All other registers remain unclocked.'
          ],
          solution: 'Active control signals: PC_OE, IR_LE, PC_INC, BUS_IMMED_OE, R0_WR.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Hardwired control units use logic gates for maximum speed; microprogrammed units use ROM.',
          'Instructions break down into discrete T-states (T0 through T4).',
          'At each clock edge, specific control lines are asserted while all others remain inactive.'
        ],
        terminology: [
          { term: 'Micro-operation', definition: 'An elementary hardware operation performed on data stored in registers in a single clock pulse.' },
          { term: 'Ring Counter', definition: 'A circular shift register that generates sequential timing pulses (T0, T1, T2, ...).' }
        ]
      },
      quiz: [
        {
          question: 'In which T-state does the Program Counter (PC) increment during normal sequential instruction execution?',
          options: [
            'T0 (FETCH)',
            'T1 (DECODE)',
            'T3 (MEMORY)',
            'T4 (WRITE-BACK)'
          ],
          correctAnswerIndex: 0,
          explanation: 'The PC increments on the trailing clock edge of T0 (FETCH) so the processor is immediately ready for the next instruction.'
        }
      ]
    },
    {
      id: 'mod-03-les-06',
      moduleId: 'mod-03',
      lessonNumber: 6,
      title: 'Single-Bus Datapath Organisation',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand single-bus microarchitectures and their trade-offs.',
        'Analyze bus contention and why a single-bus datapath cannot transfer two operands simultaneously.',
        'Explain the necessity of Temporary Storage Registers (Y and Z registers).'
      ],
      theory: {
        introduction: 'The simplest and most economical CPU datapath uses a single internal shared bus. While cost-effective and easy to route in silicon, single-bus systems require multiple clock cycles to move operands.',
        sections: [
          {
            title: '1. The Single-Bus Constraint',
            content: 'In a single-bus datapath, all register outputs and inputs share the same physical 8-bit copper wires. Because only ONE value can exist on the bus at any instant without causing a short circuit, an ALU operation with two register operands (e.g., ADD R0, R1) CANNOT send both operands to the ALU in the same clock cycle!'
          },
          {
            title: '2. The Temporary Register Solution (Y & Z Latches)',
            content: 'To perform ADD R0, R1 on a single-bus CPU:\n• Cycle 1: Assert R0_OE. Place R0 onto the bus. Latch it into Temporary Register Y at ALU input A.\n• Cycle 2: Assert R1_OE. Place R1 onto the bus directly to ALU input B. ALU adds Y + R1. Latch result into Temporary Register Z at ALU output.\n• Cycle 3: Assert Z_OE. Place result onto the bus. Latch it into destination register R0.'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Cycle Count in Single-Bus vs Dual-Bus',
          problem: 'Compare the number of clock cycles required to execute `ADD R0, R1` in a single-bus datapath vs a dual-bus (or dedicated Accumulator) datapath.',
          steps: [
            'In a Single-Bus Datapath: Requires 3 micro-steps (Step 1: Move R0 to Temp Y; Step 2: Move R1 to ALU and add to Temp Y; Step 3: Move result from Temp Z to R0).',
            'In CoreLab Datapath: Accumulator (ACC) is wired directly into MUX A with dedicated traces! Therefore, `ADD ACC, R1` requires only 1 execution cycle because operand ACC does not use the shared bus!'
          ],
          solution: 'Dedicated register feeds eliminate single-bus serialization bottlenecks.'
        }
      ],
      summary: {
        keyTakeaways: [
          'A single bus can carry only one data word at a time.',
          'Classic single-bus CPUs require temporary latches (Y and Z) to buffer operands across cycles.',
          'CoreLab uses direct register multiplexing to streamline execution.'
        ],
        terminology: [
          { term: 'Temporary Register Y', definition: 'Hardware latch at the ALU input that holds the first operand while the second operand is fetched across a single shared bus.' },
          { term: 'Bus Serialization', definition: 'The necessity of executing independent data transfers sequentially due to shared bus limitations.' }
        ]
      },
      quiz: [
        {
          question: 'Why can a single-bus datapath not execute R0 + R1 in a single clock step without temporary latches?',
          options: [
            'Only one register can drive the shared bus at any given instant without contention',
            'The ALU cannot add numbers in binary',
            'The clock frequency is too fast for electrons',
            'Memory caches are turned off'
          ],
          correctAnswerIndex: 0,
          explanation: 'Placing both R0 and R1 onto the same bus simultaneously would cause a bus conflict; they must be gated sequentially.'
        }
      ]
    },
    {
      id: 'mod-03-les-07',
      moduleId: 'mod-03',
      lessonNumber: 7,
      title: 'Register Transfer and Micro-operations',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Master Register Transfer Language (RTL) notation.',
        'Represent data transfers, arithmetic operations, and conditional updates in formal RTL.',
        'Translate assembly instructions into micro-operation sequences.'
      ],
      theory: {
        introduction: 'Register Transfer Language (RTL) is the universal symbolic notation used by computer architects to specify micro-operations and internal hardware data flow.',
        sections: [
          {
            title: '1. Standard RTL Notation Rules',
            content: '• `R1 ← R0`: Copy the contents of register R0 into register R1.\n• `[MAR]`: Contents of memory address pointed to by MAR.\n• `MDR ← [MAR]`: Read memory word at address MAR into data register MDR.\n• `[MAR] ← MDR`: Write data in MDR into memory word at address MAR.\n• `PC ← PC + 1`: Increment the Program Counter.\n• Conditional transfer: `P: R1 ← R0` (if control condition P is true, perform transfer).'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      workedExamples: [
          {
            title: 'Tracing RTL for Memory Load',
            problem: 'Write the step-by-step RTL micro-operation sequence for the instruction `LOAD R2, [50]`.',
          steps: [
            'T0 (Fetch): IR ← [PC], PC ← PC + 1',
            'T1 (Decode): Decode opcode LOAD, extract address 50',
            'T2 (Address): MAR ← 50',
            'T3 (Memory Read): MDR ← [MAR]',
            'T4 (Write-Back): R2 ← MDR'
          ],
          solution: 'Five clean micro-steps transfer the memory byte into target register R2.'
        }
      ],
      summary: {
        keyTakeaways: [
          'RTL specifies exact hardware register updates at each clock pulse.',
          'Square brackets indicate memory dereferencing (`[address]`).',
          'RTL bridges high-level assembly instructions to digital logic circuits.'
        ],
        terminology: [
          { term: 'Register Transfer Language (RTL)', definition: 'Formal symbolic language used to describe internal micro-operations between CPU registers and memory.' }
        ]
      },
      quiz: [
        {
          question: 'In RTL notation, what does the expression `MDR ← [MAR]` represent?',
          options: [
            'Reading data from the memory location addressed by MAR into register MDR',
            'Multiplying MAR and MDR together',
            'Storing the contents of MDR into the Program Counter',
            'Clearing MAR to zero'
          ],
          correctAnswerIndex: 0,
          explanation: 'Square brackets denote memory lookup: read the data word at address MAR and latch it into MDR.'
        }
      ]
    },
    {
      id: 'mod-03-les-08',
      moduleId: 'mod-03',
      lessonNumber: 8,
      title: 'Data Movement Through the Internal Bus',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Trace electrical voltage propagation during a register-to-register bus transfer.',
        'Understand clock setup and hold times for edge-triggered flip-flops.',
        'Analyze bus capacitance, propagation delay, and bus driver sizing.'
      ],
      theory: {
        introduction: 'Data transfer along a copper bus trace is an analog electronic phenomenon governed by capacitance, inductance, and resistance, even though we treat it as digital 1s and 0s.',
        sections: [
          {
            title: '1. The Anatomy of a Bus Transfer',
            content: 'When R0 transfers a byte to R1 across the bus:\n1. Control Unit asserts R0_OE (Output Enable). Tri-state buffers leave High-Z and drive the 8 bus lines to 5V or 0V.\n2. Copper trace capacitance charges or discharges. Signals take ~2–5 ns to stabilize (propagation delay).\n3. Control Unit asserts R1_LE (Load Enable).\n4. Master clock transitions from LOW to HIGH. R1 latches the stable voltage levels into its D flip-flops.\n5. Control Unit deasserts R0_OE and R1_LE, returning the bus to idle.'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Setup and Hold Time Violations',
          problem: 'A register requires a setup time (t_setup) of 2 ns before the clock edge and a hold time (t_hold) of 1 ns after the clock edge. If data arrives on the bus 0.8 ns before the clock edge, what happens?',
          steps: [
            'Data arrives 0.8 ns before the clock edge.',
            'Required setup time is 2.0 ns.',
            'Because 0.8 ns < 2.0 ns, a Setup Time Violation occurs.',
            'The flip-flop may enter a Metastable state, oscillating unpredictably between 0 and 1.'
          ],
          solution: 'A timing violation occurs, resulting in metastability and corrupted data!'
        }
      ],
      summary: {
        keyTakeaways: [
          'Data transfers require sufficient propagation time for voltages to stabilize.',
          'Setup and hold times must be respected to avoid metastability.',
          'Tristate drivers must be sized to overcome bus parasitic capacitance.'
        ],
        terminology: [
          { term: 'Setup Time', definition: 'Minimum time data must remain stable BEFORE the active clock edge.' },
          { term: 'Hold Time', definition: 'Minimum time data must remain stable AFTER the active clock edge.' },
          { term: 'Metastability', definition: 'An unstable electronic state where a flip-flop fails to settle into a clean 0 or 1.' }
        ]
      },
      quiz: [
        {
          question: 'What dangerous condition can occur if register inputs change during the setup time window?',
          options: [
            'Metastability and corrupted register contents',
            'The CPU clock frequency doubles',
            'The power supply switches off',
            'RAM expands its capacity'
          ],
          correctAnswerIndex: 0,
          explanation: 'Violating setup or hold times causes flip-flop metastability, where circuits balance between logic 0 and 1 unpredictably.'
        }
      ]
    },
    {
      id: 'mod-03-les-09',
      moduleId: 'mod-03',
      lessonNumber: 9,
      title: 'Memory Interface: MAR and MDR',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the specific roles of the Memory Address Register (MAR) and Memory Data Register (MDR).',
        'Analyze how MAR and MDR bridge fast CPU flip-flops with slower external SRAM timing.',
        'Trace complete memory READ and WRITE bus cycles in CoreLab.'
      ],
      theory: {
        introduction: 'External memory chips (SRAM/DRAM) reside outside the CPU core on printed circuit boards. The Memory Address Register (MAR) and Memory Data Register (MDR) form the specialized gateway interfacing the CPU with external RAM.',
        sections: [
          {
            title: '1. Memory Address Register (MAR)',
            content: 'The MAR is a unidirectional 8-bit register connected directly to the external Address Bus pins (A0–A7). It holds the target memory location steady while the RAM address decoders select the physical row and column.'
          },
          {
            title: '2. Memory Data Register (MDR)',
            content: 'The MDR is a bidirectional 8-bit transceiver connected to the external Data Bus pins (D0–D7). It acts as an electronic shock absorber: buffering data from the CPU before driving external traces during a STORE, or holding data retrieved from RAM during a LOAD.'
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Tracing Memory Read Cycle (LOAD)',
          problem: 'Trace the signals and registers active during `LOAD R1, [50]`.',
          steps: [
            'Step 1: MAR ← 50 (Address 50 latched into MAR; address bus lines A0–A7 stabilize).',
            'Step 2: Control Unit asserts RAM_CS (Chip Select) and RAM_OE (Output Enable).',
            'Step 3: RAM row/column decoders select byte 50. Data appears on external data bus.',
            'Step 4: MDR latches data from external bus (DIR = IN).',
            'Step 5: MDR drives internal bus; R1 latches the data (R1 ← MDR).'
          ],
          solution: 'Data flows: RAM[50] → External Bus → MDR → Internal Bus → Register R1.'
        }
      ],
      summary: {
        keyTakeaways: [
          'MAR is strictly for addresses; MDR is strictly for data.',
          'MAR and MDR protect internal registers from external bus noise and capacitance.',
          'In Harvard architecture, MAR and MDR access Data RAM, never Instruction ROM.'
        ],
        terminology: [
          { term: 'Memory Address Register (MAR)', definition: 'Register holding the memory address currently being read or written.' },
          { term: 'Memory Data Register (MDR)', definition: 'Bidirectional register that buffers data words transferred to or from memory.' }
        ]
      },
      quiz: [
        {
          question: 'Does the Memory Address Register (MAR) store the data being written to memory?',
          options: [
            'No, MAR stores only the target memory address; MDR stores the data',
            'Yes, MAR stores both address and data simultaneously',
            'No, MAR stores the ALU status flags',
            'Yes, MAR is an external DRAM chip'
          ],
          correctAnswerIndex: 0,
          explanation: 'MAR holds the address (where); MDR holds the data (what).'
        }
      ]
    }
  ]
};
