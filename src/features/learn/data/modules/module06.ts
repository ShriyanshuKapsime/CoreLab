import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_06: CurriculumModule = {
  id: 'mod-06',
  number: 6,
  title: 'Instruction Execution and Pipelining',
  subtitle: 'Instruction Cycles, Micro-Operations, Timing, and Pipeline Hazards',
  description: 'Master the mechanics of instruction execution: clock cycles, T-states, micro-operations in RTL, hardwired vs microprogrammed control, and modern 5-stage RISC pipelining with hazard resolution and forwarding.',
  difficulty: 'Advanced',
  estimatedHours: '4.5 Hours',
  lessons: [
    {
      id: 'mod-06-les-01',
      moduleId: 'mod-06',
      lessonNumber: 1,
      title: 'The Instruction Cycle: Fetch, Decode, Execute',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Define the fundamental phases of the Von Neumann / Harvard instruction cycle.',
        'Trace the progression of state from instruction address generation to result write-back.',
        'Understand the condition check for external interrupts at the end of every cycle.'
      ],
      theory: {
        introduction: 'The central function of a CPU is executing a sequence of stored instructions. This continuous loop—from boot to shutdown—is known as the Instruction Cycle (or Fetch-Decode-Execute cycle).',
        sections: [
          {
            title: '1. The Core Phases',
            content: 'The basic instruction cycle consists of three primary phases:\n1. Fetch: The CPU fetches the instruction byte from memory at the address stored in the Program Counter (PC).\n2. Decode: The Control Unit decodes the opcode bits to determine the operation, required operands, and datapath routing.\n3. Execute: The CPU performs the designated operation (ALU calculation, memory load/store, register move, or program counter branch).'
          },
          {
            title: '2. Extended 5-Phase Sub-Cycles',
            content: 'In modern architectures and detailed simulators like CoreLab, the cycle is refined into 5 distinct sub-cycles:\n• T0 Fetch: PC -> MAR, Read ROM -> MDR -> IR, PC increment.\n• T1 Decode: Opcode decoded, operand registers selected, control lines set.\n• T2 Execute: ALU performs arithmetic/logic, or address calculation.\n• T3 Memory: Read/write to Data RAM if instruction references memory.\n• T4 Write-Back: Result written back to destination register.'
          },
          {
            title: '3. Interrupt Check Phase',
            content: 'Between the completion of Write-Back and the start of the next Fetch, the processor samples its interrupt request lines (INTR). If an unmasked interrupt is active, the CPU suspends regular sequencing, pushes PC to the stack, and jumps to the Interrupt Service Routine (ISR).'
          }
        ]
      },
      diagramType: 'fetch_decode_execute',
      workedExamples: [
        {
          title: 'Tracing ADD R0, R1 Cycle Phases',
          problem: 'Identify the actions during Fetch, Decode, Execute, and Write-Back for ADD R0, R1.',
          steps: [
            'Fetch: Read opcode from address in PC into IR; increment PC.',
            'Decode: Control Unit identifies ADD instruction; activates MUX A (R0) and MUX B (R1); sets ALU control lines to ADD.',
            'Execute: ALU adds values of R0 and R1; updates Zero, Carry, Negative, and Overflow flags.',
            'Write-Back: ALU output placed onto central data bus; clocked into destination register R0.'
          ],
          solution: 'Four distinct phases complete the register-to-register addition.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The instruction cycle repeats indefinitely: Fetch -> Decode -> Execute -> (Write-Back) -> Interrupt Check.',
          'The Program Counter points to the current instruction during Fetch and increments before Execute.',
          'CoreLab exposes this exact 5-phase breakdown visually in the Basic and Advanced simulators.'
        ],
        terminology: [
          { term: 'Instruction Cycle', definition: 'The end-to-end process by which a computer retrieves a program instruction from memory, decodes it, and carries out the specified action.' },
          { term: 'Write-Back', definition: 'The final phase of an instruction cycle where the computational result is committed to a destination register or memory location.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-01-01',
          question: 'What occurs immediately after the Fetch phase in the instruction cycle?',
          options: [
            'Operand Write-Back',
            'Instruction Decode',
            'Interrupt Service Routine',
            'ALU Calculation'
          ],
          correctAnswerIndex: 1,
          explanation: 'The Instruction Register receives the fetched opcode, which is immediately decoded by the Control Unit in the Decode phase.'
        },
        {
          id: 'q-06-01-02',
          question: 'When does the CPU check for pending hardware interrupts?',
          options: [
            'In the middle of the ALU execution stage',
            'Only when PC is reset to zero',
            'At the conclusion of the current instruction cycle before fetching the next',
            'During the decode of every jump instruction'
          ],
          correctAnswerIndex: 2,
          explanation: 'To maintain instruction atomicity and consistent architectural state, the processor samples interrupt lines at the completion of an instruction cycle.'
        }
      ]
    },
    {
      id: 'mod-06-les-02',
      moduleId: 'mod-06',
      lessonNumber: 2,
      title: 'Detailed Instruction Execution: Step-by-Step Micro-Operations',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Break down complex assembly instructions into elementary micro-operations.',
        'Understand how control signals orchestrate bus gating, register latching, and ALU operations.',
        'Analyze step-by-step micro-operation sequences for LOAD, STORE, ADD, and JMP.'
      ],
      theory: {
        introduction: 'An instruction is not an atomic physical event. Inside the processor, every machine instruction decomposes into a sequence of atomic hardware actions called micro-operations (micro-ops).',
        sections: [
          {
            title: '1. What is a Micro-Operation?',
            content: 'A micro-operation is an elementary digital hardware operation executed during a single clock pulse. Examples include:\n• Transferring data from one register to another across a shared internal bus.\n• Setting the ALU function select lines and latching the output.\n• Incrementing a counter register (such as PC).\n• Asserting a memory read or write strobe.'
          },
          {
            title: '2. Micro-Operations for MOV R0, [addr] (LOAD)',
            content: '1. T0 (Fetch 1): MAR <- PC; Read Memory; MDR <- MemData; IR <- MDR; PC <- PC + 1\n2. T1 (Fetch 2/Decode): Opcode decoded as LOAD. Read operand address from memory: MAR <- PC; PC <- PC + 1; Read Memory; MDR <- MemData\n3. T2 (Addr Setup): MAR <- MDR (target address placed into Memory Address Register)\n4. T3 (Memory Read): Read Data RAM; MDR <- RAM[MAR]\n5. T4 (Write-Back): Bus <- MDR; R0 <- Bus'
          },
          {
            title: '3. Control Signal Assertions',
            content: 'For each micro-step, the Control Unit asserts a specific combination of control lines: BUS_OE (output enable), REG_WR (register write latch), MEM_RD (memory read strobe), and ALU_SEL (ALU operation selector).'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      workedExamples: [
        {
          title: 'Micro-Operations for JMP 0x2A',
          problem: 'Show the micro-operation sequence to execute an unconditional jump to address 0x2A.',
          steps: [
            'T0: Fetch JMP opcode byte: MAR <- PC, Mem Read, IR <- Mem[MAR], PC <- PC + 1.',
            'T1: Decode JMP. Fetch target address byte: MAR <- PC, Mem Read, MDR <- Mem[MAR], PC <- PC + 1.',
            'T2: Execute Jump: PC <- MDR (the Program Counter is overwritten with target address 0x2A).'
          ],
          solution: 'Overwriting the PC in T2 redirects the next instruction fetch to address 0x2A.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Micro-operations are the atomic building blocks of all computer instructions.',
          'Each micro-operation executes within one clock pulse under the control of hardware signal lines.',
          'CoreLab allows micro-stepping through individual T-states to observe exact register transfers.'
        ],
        terminology: [
          { term: 'Micro-Operation', definition: 'An elementary hardware operation performed on data stored in one or more registers during a single clock pulse.' },
          { term: 'Control Word', definition: 'A binary vector where each bit corresponds to a physical control wire (enable, latch, select) in the CPU.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-02-01',
          question: 'What hardware action performs an unconditional branch (JMP)?',
          options: [
            'Clearing the accumulator register',
            'Overwriting the Program Counter (PC) with the target address',
            'Asserting the ALU carry flag',
            'Halting the master clock generator'
          ],
          correctAnswerIndex: 1,
          explanation: 'Jumping to a new code address is achieved by loading the target address directly into the Program Counter, so the next fetch retrieves the target instruction.'
        }
      ]
    },
    {
      id: 'mod-06-les-03',
      moduleId: 'mod-06',
      lessonNumber: 3,
      title: 'Timing Diagrams, Clock Cycles, and T-States',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Read and interpret CPU timing diagrams.',
        'Distinguish between master clock periods (T-states) and instruction cycle duration.',
        'Understand propagation delays, setup times, and hold times in digital sequencing.'
      ],
      theory: {
        introduction: 'Digital computers are synchronous systems governed by a master clock signal. Every micro-operation must satisfy strict electrical timing constraints to guarantee data integrity.',
        sections: [
          {
            title: '1. Clock Periods and T-States',
            content: '• Clock Cycle (Period T): The time between two successive rising (or falling) clock edges: T = 1 / Frequency.\n• T-State: One sub-interval of an instruction cycle corresponding to exactly one clock cycle. A multi-step instruction takes several T-states (e.g., T0, T1, T2, T3, T4).\n• Machine Cycle: The time required to access memory or an I/O device (typically 3 to 5 T-states).'
          },
          {
            title: '2. Digital Timing Constraints',
            content: '• Setup Time (t_su): Minimum time data must be stable before the clock edge arrives.\n• Hold Time (t_h): Minimum time data must remain stable after the clock edge has transitioned.\n• Propagation Delay (t_pd): Time elapsed between a clock edge and the valid output of a flip-flop or logic gate.'
          },
          {
            title: '3. Clock Frequency vs Path Delay',
            content: 'The maximum operating clock frequency is limited by the critical path delay: T_min >= t_pd(register) + t_comb(ALU/logic) + t_su(destination register).'
          }
        ]
      },
      diagramType: 'pipeline_timing',
      interactiveDemoType: 'clock_performance',
      workedExamples: [
        {
          title: 'Calculating Maximum Clock Frequency',
          problem: 'A CPU datapath has register propagation delay t_pd = 0.8 ns, ALU logic delay t_comb = 3.2 ns, and register setup time t_su = 0.5 ns. What is the maximum clock frequency?',
          steps: [
            'Calculate minimum clock period T_min: T_min = 0.8 ns + 3.2 ns + 0.5 ns = 4.5 ns.',
            'Calculate maximum frequency: f_max = 1 / T_min = 1 / (4.5 × 10^-9 s) = 222.2 MHz.'
          ],
          solution: 'The maximum clock frequency is 222.2 MHz. Attempting to clock faster will cause timing violations and corrupted data.'
        }
      ],
      summary: {
        keyTakeaways: [
          'A T-state represents exactly one clock cycle during which micro-operations take place.',
          'The maximum clock speed of a processor is dictated by the longest combinational delay path between registers.',
          'CoreLab visualises T0 through T4 states with real-time signal indications.'
        ],
        terminology: [
          { term: 'T-State', definition: 'The smallest discrete time unit in a CPU timing diagram, bounded by two consecutive active clock transitions.' },
          { term: 'Critical Path', definition: 'The slowest signal path through combinational logic between two clocked storage elements that limits maximum clock frequency.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-03-01',
          question: 'If the critical path delay of a CPU datapath is 2.5 nanoseconds, what is the theoretical maximum clock speed?',
          options: [
            '100 MHz',
            '400 MHz',
            '1 GHz',
            '2.5 GHz'
          ],
          correctAnswerIndex: 1,
          explanation: 'Frequency f = 1 / T = 1 / (2.5 × 10^-9 s) = 400,000,000 Hz = 400 MHz.'
        }
      ]
    },
    {
      id: 'mod-06-les-04',
      moduleId: 'mod-06',
      lessonNumber: 4,
      title: 'Control Unit Sequencing: Hardwired vs Microprogrammed',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Analyze the two primary architectures for CPU Control Units: Hardwired and Microprogrammed.',
        'Compare speed, circuit complexity, chip area, and instruction set flexibility.',
        'Understand control ROM, micro-instructions, and micro-program counters.'
      ],
      theory: {
        introduction: 'The Control Unit is the brain of the processor. It generates the exact sequence of digital signals that control multiplexers, ALU functions, register latch enables, and memory lines. How are these signals generated?',
        sections: [
          {
            title: '1. Hardwired Control Units',
            content: 'In a hardwired control unit, control logic is implemented entirely with fixed combinational gates, decoders, and finite state machine (FSM) sequencers.\n• Inputs: Instruction opcode bits, step counter (T-state), status flags, external signals.\n• Advantages: Extremely fast execution (no memory access required), optimized chip area.\n• Disadvantages: Complex to design and debug; virtually impossible to modify after chip fabrication (inflexible).'
          },
          {
            title: '2. Microprogrammed Control Units (Wilkes Architecture)',
            content: 'In a microprogrammed control unit, control signals are generated by executing a miniature software program (microcode) stored in a fast internal Control ROM.\n• Each machine instruction points to a starting address in Control ROM.\n• Micro-instructions contain control words that directly assert control lines.\n• Advantages: Highly flexible, easy to fix bugs or add new instructions, systematic design.\n• Disadvantages: Slower than hardwired control due to Control ROM lookup latency.'
          },
          {
            title: '3. Modern CISC vs RISC Approaches',
            content: 'RISC processors (ARM, RISC-V) exclusively use hardwired control for single-cycle efficiency. Modern x86 CISC processors use a hybrid approach: simple, frequent instructions are hardwired, while complex instructions decode into sequences of micro-operations via microcode ROM.'
          }
        ]
      },
      diagramType: 'cpu_internal_architecture',
      workedExamples: [
        {
          title: 'Comparing Hardwired vs Microprogrammed Trade-offs',
          problem: 'Why did early CISC processors (such as the Motorola 68000 and Intel 8086) use microprogrammed control, while modern RISC-V processors use hardwired control?',
          steps: [
            'Early CISC: Hundreds of complex instructions with variable lengths and addressing modes. Designing gate-level logic was error-prone; microcode ROM allowed clean debugging and microcode patches.',
            'RISC: Reduced, orthogonal instruction set with fixed instruction formats and single-cycle target execution. Gate-level hardwired control is much faster and eliminates ROM read latency.'
          ],
          solution: 'Instruction complexity favors microprogramming; instruction simplicity and execution speed favor hardwired control.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Hardwired control uses combinational logic gates and FSMs for maximum execution speed.',
          'Microprogrammed control stores control sequences in a Control ROM (microcode) for design flexibility.',
          'RISC architectures standardise on hardwired control; CISC chips use hybrid decoders.'
        ],
        terminology: [
          { term: 'Microcode', definition: 'A low-level layer of hardware control code stored inside a processor that translates machine instructions into sequences of circuit-level operations.' },
          { term: 'Hardwired Control', definition: 'A CPU control unit design where control signals are generated by fixed physical combinational logic circuits.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-04-01',
          question: 'What is the primary advantage of a hardwired control unit over a microprogrammed control unit?',
          options: [
            'Ease of modifying instructions after fabrication',
            'Superior execution speed due to direct combinational logic',
            'Lower design complexity and shorter engineering design time',
            'No need for clock signals'
          ],
          correctAnswerIndex: 1,
          explanation: 'Hardwired control units generate control signals directly via high-speed logic gates, avoiding the memory lookup latency of microcode ROM.'
        }
      ]
    },
    {
      id: 'mod-06-les-05',
      moduleId: 'mod-06',
      lessonNumber: 5,
      title: 'Micro-Operations and Register Transfer Language (RTL)',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Formulate CPU operations using standard Register Transfer Language (RTL) notation.',
        'Express conditional micro-transfers and concurrent operations.',
        'Map RTL statements to physical datapath hardware connections.'
      ],
      theory: {
        introduction: 'To design and document digital processors precisely, computer engineers use Register Transfer Language (RTL)—a symbolic notation that describes the flow of digital data between hardware registers.',
        sections: [
          {
            title: '1. Basic RTL Syntax and Conventions',
            content: '• Transfer operator: `<-` denotes the latching of data into a register on the active clock edge.\n  Example: `R1 <- R0` copies the contents of R0 into R1.\n• Memory reference: `Mem[address]` or `M[address]` indicates memory cell contents.\n  Example: `MDR <- Mem[MAR]` loads data from RAM at MAR address into MDR.\n• Bit subfields: Subscripts or brackets denote bit ranges.\n  Example: `PC(7-0)` indicates the low 8 bits of PC.'
          },
          {
            title: '2. Concurrent and Conditional Operations',
            content: '• Concurrent operations (separated by commas): Happen simultaneously during the same clock cycle.\n  Example: `MAR <- PC, PC <- PC + 1`\n• Conditional control: A boolean condition preceding a colon indicates that the transfer occurs only when the condition is asserted.\n  Example: `T2 and Zero: PC <- TargetAddr` (Conditional branch taken if Zero flag is 1).'
          },
          {
            title: '3. Hardware Mapping',
            content: 'Every RTL statement directly implies physical hardware:\n• A destination register requires an input clock-enable signal.\n• A source register requires an output tri-state buffer or multiplexer channel.\n• An arithmetic expression requires an ALU or hardware incrementer.'
          }
        ]
      },
      diagramType: 'single_bus_datapath',
      interactiveDemoType: 'datapath_transfer',
      workedExamples: [
        {
          title: 'Writing Complete RTL for SUB R0, R2',
          problem: 'Write the complete RTL micro-operation sequence for SUB R0, R2 in a synchronous CPU datapath.',
          steps: [
            'T0 (Fetch): MAR <- PC, PC <- PC + 1',
            'T1 (Decode): IR <- Mem[MAR]',
            'T2 (Execute): ALU_OUT <- R0 - R2, Flags <- ALU_FLAGS',
            'T3 (Write-Back): R0 <- ALU_OUT'
          ],
          solution: 'Four clean RTL steps specify the entire hardware cycle.'
        }
      ],
      summary: {
        keyTakeaways: [
          'RTL provides an exact, unambiguous specification of digital processor operations.',
          'Statements separated by commas execute concurrently in the same clock pulse.',
          'Every RTL transfer corresponds directly to physical multiplexers, buses, and register clock-enables.'
        ],
        terminology: [
          { term: 'Register Transfer Language (RTL)', definition: 'A formal symbolic language used to describe the transfer of information between registers and functional units in digital systems.' },
          { term: 'Concurrent Operations', definition: 'Multiple register transfers that occur simultaneously within the same clock cycle.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-05-01',
          question: 'In RTL notation, what does "MAR <- PC, PC <- PC + 1" mean?',
          options: [
            'PC increments first, then MAR receives the incremented value',
            'Both transfers occur concurrently during the same clock pulse',
            'MAR and PC are swapped in value',
            'An error occurred because two registers cannot be written at once'
          ],
          correctAnswerIndex: 1,
          explanation: 'In RTL, operations separated by a comma occur concurrently in the same clock period. MAR latches the old PC value while PC increments simultaneously.'
        }
      ]
    },
    {
      id: 'mod-06-les-06',
      moduleId: 'mod-06',
      lessonNumber: 6,
      title: 'Introduction to Pipelining: Concept and Motivation',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the assembly line analogy of processor pipelining.',
        'Distinguish between latency and throughput in computer systems.',
        'Calculate theoretical speedup from ideal pipelining.'
      ],
      theory: {
        introduction: 'In a non-pipelined processor, an instruction must complete all its phases before the next instruction can begin. Pipelining applies the industrial assembly line concept to computer architecture to dramatically increase instruction throughput.',
        sections: [
          {
            title: '1. The Laundry / Assembly Line Analogy',
            content: 'Imagine washing, drying, folding, and storing laundry:\n• Non-pipelined: Wash load 1 (30m), Dry load 1 (30m), Fold load 1 (30m), Store load 1 (30m) = 2 hours per load. 4 loads take 8 hours!\n• Pipelined: As soon as load 1 finishes washing and enters the dryer, load 2 enters the washer! Once the pipeline fills, one fresh load completes every 30 minutes.'
          },
          {
            title: '2. Latency vs Throughput',
            content: '• Latency: The total time required for an individual instruction to complete from start to finish. Pipelining does NOT decrease individual instruction latency (in fact, pipeline register overhead slightly increases it).\n• Throughput: The number of instructions completed per unit of time. Pipelining dramatically increases throughput by overlapping instruction execution.'
          },
          {
            title: '3. Theoretical Speedup',
            content: 'For an ideal k-stage pipeline with balanced stage delays:\n• Non-pipelined time for N instructions: T_seq = N × k × t_stage\n• Pipelined time for N instructions: T_pipe = (k + N - 1) × t_stage\n• Speedup = T_seq / T_pipe = (N × k) / (k + N - 1). As N -> infinity, Speedup -> k.'
          }
        ]
      },
      diagramType: 'pipeline_timing',
      workedExamples: [
        {
          title: 'Calculating Ideal Pipeline Speedup',
          problem: 'A 5-stage pipeline has equal 2 ns stages. How long does it take to execute 1,000 instructions compared to a non-pipelined processor?',
          steps: [
            'Non-pipelined execution time: T_seq = 1000 × (5 × 2 ns) = 10,000 ns.',
            'Pipelined execution time: T_pipe = (5 + 1000 - 1) × 2 ns = 1004 × 2 ns = 2,008 ns.',
            'Calculate speedup: Speedup = 10,000 ns / 2,008 ns = 4.98×.'
          ],
          solution: 'Ideal speedup closely approaches the number of pipeline stages (5×) for large instruction sequences.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Pipelining overlaps the execution of multiple instructions to maximize throughput.',
          'Pipelining does not reduce the latency of an individual instruction; it increases completion rate.',
          'An ideal k-stage pipeline achieves an asymptotic speedup of k× over unpipelined execution.'
        ],
        terminology: [
          { term: 'Throughput', definition: 'The rate at which a computer system completes instructions or tasks per second.' },
          { term: 'Pipeline Speedup', definition: 'The ratio of execution time of a non-pipelined processor to a pipelined processor for the same workload.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-06-01',
          question: 'Does pipelining decrease the latency of an individual instruction?',
          options: [
            'Yes, an instruction finishes in 1/k of the original time',
            'No, pipelining increases instruction throughput, but individual instruction latency remains the same or slightly increases',
            'Yes, because all clock signals run 10 times faster',
            'Only for branch instructions'
          ],
          correctAnswerIndex: 1,
          explanation: 'Pipelining overlaps stages so many instructions run concurrently. An individual instruction still takes all stages to complete, so individual latency is not reduced.'
        }
      ]
    },
    {
      id: 'mod-06-les-07',
      moduleId: 'mod-06',
      lessonNumber: 7,
      title: 'The Classic 5-Stage RISC Pipeline (IF, ID, EX, MEM, WB)',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Analyze each of the 5 canonical stages of the Patterson & Hennessy RISC pipeline.',
        'Understand the purpose and contents of inter-stage pipeline registers (IF/ID, ID/EX, EX/MEM, MEM/WB).',
        'Trace instruction flow through the pipeline datapath.'
      ],
      theory: {
        introduction: 'The standard computer architecture benchmark is the classic 5-stage RISC pipeline introduced by David Patterson and John Hennessy. It represents the foundation of modern high-performance microprocessors.',
        sections: [
          {
            title: '1. The Five Stages',
            content: '1. IF (Instruction Fetch): Read instruction from Instruction Cache at PC; increment PC; write into IF/ID register.\n2. ID (Instruction Decode & Register Read): Decode opcode; read source registers from register file; sign-extend immediate; write into ID/EX register.\n3. EX (Execution & ALU): Perform arithmetic/logical operation or compute effective memory address; write into EX/MEM register.\n4. MEM (Memory Access): Read data from or write data to Data Cache for load/store instructions; write into MEM/WB register.\n5. WB (Write-Back): Write the result from memory or ALU back into the destination register file.'
          },
          {
            title: '2. Inter-Stage Pipeline Registers',
            content: 'Between each stage sit pipeline registers (IF/ID, ID/EX, EX/MEM, MEM/WB). These edge-triggered registers isolate stages so that Stage N can work on Instruction I+1 while Stage N+1 works on Instruction I simultaneously without signal collisions.'
          },
          {
            title: '3. Balanced Clock Cycle',
            content: 'The master clock cycle time must be set to the delay of the single slowest stage plus the pipeline register setup and hold overhead.'
          }
        ]
      },
      diagramType: 'pipeline_timing',
      interactiveDemoType: 'pipeline_visualizer',
      workedExamples: [
        {
          title: 'Tracking 5 Instructions Through 5 Stages',
          problem: 'Show the pipeline occupancy matrix for 5 independent instructions over clock cycles 1 to 9.',
          steps: [
            'Cycle 1: I1 (IF)',
            'Cycle 2: I1 (ID), I2 (IF)',
            'Cycle 3: I1 (EX), I2 (ID), I3 (IF)',
            'Cycle 4: I1 (MEM), I2 (EX), I3 (ID), I4 (IF)',
            'Cycle 5: I1 (WB), I2 (MEM), I3 (EX), I4 (ID), I5 (IF)  <- Pipeline Full!',
            'Cycle 6: I2 (WB), I3 (MEM), I4 (EX), I5 (ID)',
            'Cycle 7: I3 (WB), I4 (MEM), I5 (EX)',
            'Cycle 8: I4 (WB), I5 (MEM)',
            'Cycle 9: I5 (WB)  <- All 5 instructions completed in 9 cycles!'
          ],
          solution: 'In 9 clock cycles, 5 instructions completed, whereas non-pipelined execution would require 5 × 5 = 25 cycles.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The 5 classic stages are IF, ID, EX, MEM, and WB.',
          'Inter-stage pipeline registers preserve intermediate operands and control signals across clock ticks.',
          'Once the pipeline is filled, an instruction completes on every single clock cycle (CPI = 1 in the ideal case).'
        ],
        terminology: [
          { term: 'Pipeline Register', definition: 'A clocked storage barrier between adjacent pipeline stages that isolates combinational logic paths.' },
          { term: 'Clock Cycles Per Instruction (CPI)', definition: 'The average number of clock cycles required to execute and complete a single instruction.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-07-01',
          question: 'In which stage of the 5-stage RISC pipeline is the memory address calculated for a LOAD instruction?',
          options: [
            'IF (Instruction Fetch)',
            'ID (Instruction Decode)',
            'EX (Execution)',
            'WB (Write-Back)'
          ],
          correctAnswerIndex: 2,
          explanation: 'The EX stage uses the ALU to add the base register and immediate offset to determine the effective memory address.'
        }
      ]
    },
    {
      id: 'mod-06-les-08',
      moduleId: 'mod-06',
      lessonNumber: 8,
      title: 'Pipeline Hazards: Structural, Data, and Control',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Categorize the three major classes of pipeline hazards: Structural, Data, and Control.',
        'Analyze structural conflicts arising from shared hardware resources.',
        'Examine control hazards caused by conditional branches and branch penalties.'
      ],
      theory: {
        introduction: 'In the real physical world, pipelines cannot always sustain one instruction per cycle. Situations that prevent the next instruction in the stream from executing in its designated clock cycle are called Pipeline Hazards.',
        sections: [
          {
            title: '1. The Three Hazard Classes',
            content: '1. Structural Hazards: Hardware resource conflicts where two pipeline stages demand the same physical hardware resource simultaneously.\n2. Data Hazards: An instruction depends on the result of an earlier instruction that is still in flight in the pipeline.\n3. Control Hazards: Caused by branch and jump instructions where the next address to fetch depends on the outcome of a branch decision that is still being evaluated.'
          },
          {
            title: '2. Structural Hazards and Solutions',
            content: 'Example: In a unified Von Neumann memory architecture with a single memory bus, if Stage 1 (IF) tries to fetch an instruction while Stage 4 (MEM) tries to read data from RAM, a structural collision occurs!\nSolutions:\n• Separate Instruction and Data caches (Harvard cache architecture).\n• Stall the pipeline for one cycle (bubble).'
          },
          {
            title: '3. Control Hazards and Branch Penalties',
            content: 'When a conditional branch is fetched in Cycle 1, its condition and target address are not resolved until Cycle 3 (EX) or Cycle 2 (ID). If the CPU guesses incorrectly or waits, instructions fetched in the interim must be discarded (pipeline flush), introducing dead cycles known as the branch penalty.'
          }
        ]
      },
      diagramType: 'pipeline_hazards',
      workedExamples: [
        {
          title: 'Analyzing Branch Penalty in a 5-Stage Pipeline',
          problem: 'If a conditional branch decision is resolved at the end of the EX stage (Cycle 3), how many clock cycles are wasted if the branch is taken?',
          steps: [
            'Cycle 1: Branch fetched (IF).',
            'Cycle 2: Branch decoded (ID). Instruction at PC+1 fetched (IF).',
            'Cycle 3: Branch evaluated in EX. Target address computed. Instruction at PC+2 fetched (IF).',
            'At end of Cycle 3: Branch evaluates TAKEN. The instructions fetched in Cycle 2 and 3 are wrong and must be flushed.'
          ],
          solution: '2 clock cycles are wasted (a 2-cycle branch penalty) by flushing the two incorrectly fetched instructions.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Hazards prevent the pipeline from achieving its ideal 1 CPI throughput.',
          'Structural hazards are resolved through hardware replication (like Harvard caches).',
          'Control hazards occur due to branches and can waste multiple cycles if branches are not predicted accurately.'
        ],
        terminology: [
          { term: 'Pipeline Hazard', definition: 'Any condition in a pipelined processor that prevents an instruction from executing during its designated clock cycle.' },
          { term: 'Branch Penalty', definition: 'The clock cycles lost due to fetching incorrect instructions following an unresolved branch.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-08-01',
          question: 'How do modern processors eliminate the structural hazard of simultaneous instruction and data memory access?',
          options: [
            'By using separate L1 Instruction and L1 Data caches (Harvard design)',
            'By doubling the clock frequency during branch instructions',
            'By removing data write-back operations',
            'By disabling pipelining during memory instructions'
          ],
          correctAnswerIndex: 0,
          explanation: 'Providing independent L1 instruction and data caches allows simultaneous instruction fetching and data load/stores without bus conflicts.'
        }
      ]
    },
    {
      id: 'mod-06-les-09',
      moduleId: 'mod-06',
      lessonNumber: 9,
      title: 'Data Hazards: RAW, WAR, WAW and Data Dependencies',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Differentiate between Read-After-Write (RAW), Write-After-Read (WAR), and Write-After-Write (WAW) dependencies.',
        'Understand why RAW is a true data dependency while WAR and WAW are name dependencies.',
        'Identify data hazard conditions in assembly code sequences.'
      ],
      theory: {
        introduction: 'Data hazards arise when an instruction depends on data that has not yet been produced or committed to registers by an earlier instruction in the pipeline.',
        sections: [
          {
            title: '1. Read-After-Write (RAW) — True Data Dependency',
            content: 'Instruction J attempts to read a register before Instruction I has written it.\nExample:\n  ADD R1, R2, R3   ; R1 <- R2 + R3 (Writes R1 in WB stage, Cycle 5)\n  SUB R4, R1, R5   ; R4 <- R1 - R5 (Reads R1 in ID stage, Cycle 3!)\nHere, SUB needs R1 before ADD has committed it to the register file. If unmitigated, SUB reads stale data!'
          },
          {
            title: '2. Write-After-Read (WAR) — Anti-Dependency',
            content: 'Instruction J attempts to write a register before Instruction I has read it.\n• In an in-order 5-stage pipeline, WAR cannot occur because register reads always happen in ID (stage 2) and register writes always happen in WB (stage 5).\n• WAR hazards can occur in out-of-order superscalar processors.'
          },
          {
            title: '3. Write-After-Write (WAW) — Output Dependency',
            content: 'Instruction J attempts to overwrite a register before Instruction I has written to it, potentially leaving the older value in the register if instructions finish out of order.'
          }
        ]
      },
      diagramType: 'pipeline_hazards',
      interactiveDemoType: 'pipeline_visualizer',
      workedExamples: [
        {
          title: 'Detecting RAW Dependencies in Assembly Code',
          problem: 'Identify all RAW dependencies in the following code:\n1. ADD R1, R2, R3\n2. AND R4, R1, R5\n3. OR  R6, R1, R7\n4. XOR R8, R1, R9',
          steps: [
            'Instruction 1 writes destination register R1 in WB (Cycle 5).',
            'Instruction 2 reads R1 in ID (Cycle 3) -> RAW hazard with Inst 1.',
            'Instruction 3 reads R1 in ID (Cycle 4) -> RAW hazard with Inst 1.',
            'Instruction 4 reads R1 in ID (Cycle 5) -> If register file supports write-first read-second in the same cycle, Inst 4 receives correct data; otherwise RAW hazard.'
          ],
          solution: 'Instructions 2 and 3 exhibit clear RAW hazards with Instruction 1.'
        }
      ],
      summary: {
        keyTakeaways: [
          'RAW (Read-After-Write) is a true data dependency that requires data forwarding or stalls.',
          'WAR and WAW hazards are artificial name dependencies that can be eliminated with register renaming in advanced out-of-order designs.',
          'In a basic in-order 5-stage pipeline, only RAW hazards can occur.'
        ],
        terminology: [
          { term: 'RAW (Read-After-Write)', definition: 'A true data hazard where an instruction attempts to read a register operand before a preceding instruction writes to it.' },
          { term: 'True Dependency', definition: 'A program dependency where data produced by one statement is consumed by another; cannot be eliminated without altering program logic.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-09-01',
          question: 'Which type of data hazard represents a true data dependency that cannot be eliminated simply by renaming registers?',
          options: [
            'Write-After-Read (WAR)',
            'Write-After-Write (WAW)',
            'Read-After-Write (RAW)',
            'Read-After-Read (RAR)'
          ],
          correctAnswerIndex: 2,
          explanation: 'RAW is a true dependency because the second instruction fundamentally requires the computational output of the first.'
        }
      ]
    },
    {
      id: 'mod-06-les-10',
      moduleId: 'mod-06',
      lessonNumber: 10,
      title: 'Pipeline Stalls, Bubbles, and Performance Impact',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand how hardware hazard detection units insert pipeline stalls (bubbles).',
        'Visualize pipeline bubbles propagating through downstream stages.',
        'Calculate CPI degradation caused by pipeline stalls.'
      ],
      theory: {
        introduction: 'When a hazard cannot be bypassed in hardware, the processor must freeze one or more stages until the required data or resource is ready. This temporary freeze is known as a stall, and the empty space it creates is called a pipeline bubble.',
        sections: [
          {
            title: '1. How Stalls are Implemented in Hardware',
            content: 'A Hazard Detection Unit monitors the pipeline registers. When it detects a hazard:\n1. Disables clocking for the PC and IF/ID pipeline register (freezes current instruction fetch and decode).\n2. Inserts all zeros (NOP / no-operation control signals) into the ID/EX pipeline register.\n3. The NOP acts as a "bubble"—it moves forward through EX, MEM, and WB without altering CPU register state or memory.'
          },
          {
            title: '2. The Load-Use Data Hazard',
            content: 'Even with hardware forwarding, an instruction immediately following a LOAD cannot read the loaded data without at least one stall cycle:\n  LW  R1, 0(R2)   ; Data available only after MEM stage (end of Cycle 4)\n  ADD R3, R1, R4   ; Needs R1 at start of EX stage (start of Cycle 4!)\nBecause time cannot travel backward, the CPU must stall ADD for 1 cycle (1 bubble).'
          },
          {
            title: '3. Compiler Instruction Scheduling',
            content: 'Optimizing compilers avoid load-use bubbles by reordering independent instructions into the delay slot following the LOAD instruction.'
          }
        ]
      },
      diagramType: 'pipeline_hazards',
      workedExamples: [
        {
          title: 'Calculating Impact of Load-Use Stalls on CPI',
          problem: 'A program consists of 20% LOAD instructions. Half of these LOADs are immediately followed by an instruction that depends on the loaded value, causing a 1-cycle stall. Assuming ideal CPI = 1.0, what is the actual CPI?',
          steps: [
            'Ideal CPI = 1.0',
            'Frequency of stalling LOADs: 0.20 × 0.50 = 0.10 (10% of instructions).',
            'Stall penalty per hazard = 1 cycle.',
            'Stall cycles per instruction = 0.10 × 1 = 0.10 cycles.',
            'Effective CPI = 1.0 + 0.10 = 1.10 cycles per instruction.'
          ],
          solution: 'The 1-cycle load-use hazard increases overall execution time by 10% (CPI = 1.10).'
        }
      ],
      summary: {
        keyTakeaways: [
          'A stall freezes earlier stages while letting downstream stages advance with NOP bubbles.',
          'The load-use hazard requires a mandatory 1-cycle stall even with forwarding hardware.',
          'Instruction reordering by compilers can hide load latency without extra hardware.'
        ],
        terminology: [
          { term: 'Pipeline Bubble', definition: 'An idle cycle inserted into a pipeline stage that performs no architectural work, equivalent to executing a NOP.' },
          { term: 'Hazard Detection Unit', definition: 'Combinational logic that detects hazards between in-flight instructions and signals pipeline stall controls.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-10-01',
          question: 'What hardware action generates a pipeline bubble in the classic 5-stage pipeline?',
          options: [
            'Resetting the processor power supply',
            'Injecting NOP control signals into the ID/EX register while holding PC and IF/ID stable',
            'Decreasing the clock frequency',
            'Flushing all CPU registers to zero'
          ],
          correctAnswerIndex: 1,
          explanation: 'A bubble is injected by deasserting all control signals in the ID/EX register (effectively a NOP) while preventing PC and IF/ID from advancing.'
        }
      ]
    },
    {
      id: 'mod-06-les-11',
      moduleId: 'mod-06',
      lessonNumber: 11,
      title: 'Forwarding (Bypassing) and Branch Prediction Concepts',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Understand the architecture of hardware data forwarding (bypassing) multiplexers.',
        'Analyze how forwarding eliminates RAW stalls between ALU instructions.',
        'Learn the fundamentals of static and dynamic branch prediction.'
      ],
      theory: {
        introduction: 'To minimize performance loss from stalls and branch penalties, modern processors use two ingenious architectural techniques: Forwarding (Bypassing) for data hazards, and Branch Prediction for control hazards.',
        sections: [
          {
            title: '1. Hardware Data Forwarding (Bypassing)',
            content: 'Notice that an ALU instruction produces its valid output at the end of the EX stage (Cycle 3). Why make subsequent instructions wait until Write-Back (Cycle 5)?\n• Forwarding wires the output of the EX/MEM and MEM/WB pipeline registers directly back to the inputs of the ALU via multiplexers.\n• Forwarding Unit logic compares destination registers in EX/MEM and MEM/WB with source registers in ID/EX. If a match is found, the multiplexer selects the forwarded value instead of reading the register file.'
          },
          {
            title: '2. What Forwarding Solves (and Cannot Solve)',
            content: '• Solves: Eliminates 100% of stalls between back-to-back ALU instructions (e.g., ADD followed by SUB).\n• Cannot Solve: The load-use hazard! A LOAD does not have data ready until the end of MEM, so an immediate dependent instruction must still stall 1 cycle.'
          },
          {
            title: '3. Branch Prediction',
            content: '• Static Branch Prediction: Always assume branches are not taken (or backward taken, forward not taken for loops).\n• Dynamic Branch Prediction: Uses hardware tables (Branch History Table, 2-bit saturating counters, Branch Target Buffer) to remember past branch behavior and predict future branches with >95% accuracy.'
          }
        ]
      },
      diagramType: 'pipeline_hazards',
      interactiveDemoType: 'branch_predictor',
      workedExamples: [
        {
          title: 'Tracing Forwarding Paths for Back-to-Back Operations',
          problem: 'Show how data forwarding resolves the dependency in:\n  ADD R1, R2, R3\n  SUB R4, R1, R5',
          steps: [
            'Cycle 3: ADD calculates R2 + R3 in ALU. Result ready at ALU output and latched into EX/MEM register.',
            'Cycle 4: SUB enters EX stage. Forwarding Unit detects that ADD\'s destination (R1 in EX/MEM) matches SUB\'s source operand (R1 in ID/EX).',
            'Forwarding Unit switches the ALU Input A multiplexer to route directly from EX/MEM instead of register file.',
            'SUB executes with the correct value with ZERO stall cycles!'
          ],
          solution: 'Hardware forwarding completely eliminates the 2-cycle stall that unforwarded execution would have required.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Forwarding routes newly computed data directly from intermediate pipeline registers to ALU inputs.',
          'Forwarding eliminates stalls between consecutive ALU instructions.',
          'Branch prediction speculatively executes instructions ahead of branch resolution to avoid control stalls.'
        ],
        terminology: [
          { term: 'Forwarding (Bypassing)', definition: 'A hardware technique that routes an uncommitted result directly from a later pipeline stage to an earlier stage that requires it.' },
          { term: 'Branch Target Buffer (BTB)', definition: 'A small cache that stores the target address of recently taken branches for rapid speculative fetching.' }
        ]
      },
      quiz: [
        {
          id: 'q-06-11-01',
          question: 'Can hardware forwarding completely eliminate the 1-cycle stall of a load-use data hazard?',
          options: [
            'Yes, forwarding eliminates all hazards without exception',
            'No, because the loaded data is not available until the end of the MEM stage, requiring at least one stall cycle',
            'Yes, by executing the load in parallel with fetch',
            'Only in Harvard architectures'
          ],
          correctAnswerIndex: 1,
          explanation: 'Because data from memory is only retrieved at the end of the MEM stage, the following instruction in EX needs the data before it physically exists; a 1-cycle stall is inevitable.'
        }
      ]
    },
    {
      id: 'mod-06-les-12',
      moduleId: 'mod-06',
      lessonNumber: 12,
      title: 'Pipeline Performance: Speedup, Efficiency, and CPI',
      estimatedTime: '25 mins',
      difficulty: 'Advanced',
      objectives: [
        'Formulate the complete Iron Law of Processor Performance.',
        'Calculate effective CPI considering structural, data, and branch hazard stall penalties.',
        'Evaluate pipeline depth trade-offs and diminishing returns of deep pipelines.'
      ],
      theory: {
        introduction: 'The ultimate evaluation of any computer architecture decision is execution time. In this final lesson, we integrate all pipeline concepts into the mathematical framework used by processor architects.',
        sections: [
          {
            title: '1. The Iron Law of Processor Performance',
            content: 'Execution Time = Instruction Count (IC) × Clock Cycles Per Instruction (CPI) × Clock Cycle Time (T_c)\n• IC: Determined by compiler and instruction set architecture.\n• CPI: Dictated by datapath implementation, memory hierarchy, and pipeline hazard frequency.\n• T_c: Dictated by circuit technology, critical path delay, and pipeline stage balancing.'
          },
          {
            title: '2. Effective CPI with Pipeline Stalls',
            content: 'CPI_effective = CPI_ideal + Stall_data + Stall_control + Stall_memory\n• CPI_ideal = 1.0 (for a single-issue scalar pipeline)\n• Stall_data = (% load-use) × 1\n• Stall_control = (% branches) × (% mispredicted) × (Branch Penalty)\n• Stall_memory = (% memory accesses) × (Miss Rate) × (Miss Penalty)'
          },
          {
            title: '3. Limits of Pipeline Depth',
            content: 'Why not build a 100-stage pipeline to achieve 10 GHz clocks? Architectural limitations include:\n• Pipeline register overhead (latch delay and clock skew consume a larger fraction of each tiny cycle).\n• Escalating hazard penalties (deeper pipelines multiply branch misprediction stalls).\n• Diminishing returns: Typical optimal pipeline depth for energy and performance is 10 to 19 stages.'
          }
        ]
      },
      diagramType: 'pipeline_timing',
      interactiveDemoType: 'clock_performance',
      workedExamples: [
        {
          title: 'Comprehensive Pipeline Execution Time Calculation',
          problem: 'A processor runs a 10-billion instruction program at 2.5 GHz. In the pipeline: ideal CPI = 1.0; 20% instructions are branches with 15% misprediction rate and 3-cycle penalty; 25% instructions are loads with 10% causing 1-cycle stall. What is the execution time?',
          steps: [
            'Branch stalls: 0.20 × 0.15 × 3 = 0.09 cycles/instruction.',
            'Load stalls: 0.25 × 0.10 × 1 = 0.025 cycles/instruction.',
            'Effective CPI: 1.0 + 0.09 + 0.025 = 1.115 cycles/instruction.',
            'Clock period T_c = 1 / (2.5 × 10^9) = 0.40 ns.',
            'Total execution time = (10 × 10^9) × 1.115 × (0.40 × 10^-9 s) = 4.46 seconds.'
          ],
          solution: 'The 10-billion instruction benchmark executes in exactly 4.46 seconds.'
        }
      ],
      summary: {
        keyTakeaways: [
          'CPU Performance = Instruction Count × CPI × Clock Cycle Time.',
          'Pipelining targets CPI = 1.0 while enabling shorter clock periods through stage division.',
          'Modern architectures balance pipeline depth against latch overhead and branch misprediction penalties.'
        ],
        terminology: [
          { term: 'Iron Law of Performance', definition: 'The equation CPU Time = Instructions × CPI × Clock Cycle Time that governs all computer architecture trade-offs.' },
          { term: 'Pipeline Efficiency', definition: 'The ratio of actual pipeline speedup to the theoretical maximum speedup (k stages).' }
        ]
      },
      quiz: [
        {
          id: 'q-06-12-01',
          question: 'According to the Iron Law of Performance, what three factors determine the total execution time of a computer program?',
          options: [
            'RAM size, Hard drive bandwidth, Monitor refresh rate',
            'Instruction count, Clock cycles per instruction (CPI), Clock cycle time',
            'Operating system version, Compiler name, Power wattage',
            'Number of transistors, Silicon die area, Cache block count'
          ],
          correctAnswerIndex: 1,
          explanation: 'The fundamental formula of computer performance is CPU Time = Instruction Count × CPI × Clock Period.'
        },
        {
          id: 'q-06-12-02',
          question: 'Why do processor architects avoid arbitrarily deep pipelines (e.g. 50+ stages)?',
          options: [
            'Transistors become completely unresponsive to electricity',
            'Register latch overhead consumes a dominant percentage of cycle time and branch misprediction penalties multiply',
            'Program files become too large to store on hard drives',
            'Memory caches cannot operate with more than 5 stages'
          ],
          correctAnswerIndex: 1,
          explanation: 'In extremely deep pipelines, pipeline register setup delays consume much of the cycle time, and a single branch misprediction flushes dozens of stages, degrading effective CPI.'
        }
      ]
    }
  ]
};
