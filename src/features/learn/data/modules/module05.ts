import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_05: CurriculumModule = {
  id: 'mod-05',
  number: 5,
  title: 'Memory and I/O Organisation',
  subtitle: 'Memory Hierarchy, Cache, Virtual Memory & I/O Subsystems',
  description: 'Explore the memory pyramid: SRAM vs DRAM, memory addressing, cache hits/misses, virtual memory translation, interrupts, and Direct Memory Access (DMA). Distinguishes simulated CoreLab SRAM from theoretical multi-level hierarchies.',
  difficulty: 'Intermediate',
  estimatedHours: '4.0 Hours',
  lessons: [
    {
      id: 'mod-05-les-01',
      moduleId: 'mod-05',
      lessonNumber: 1,
      title: 'Introduction to Computer Memory',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the role of memory as persistent and runtime storage for digital computers.',
        'Analyze the fundamental trade-off of memory systems: Speed vs Capacity vs Cost.',
        'Distinguish between primary memory (main memory) and secondary storage.'
      ],
      theory: {
        introduction: 'Memory is the second pillar of computer organisation. A processor cannot perform meaningful work without access to instructions and data stored in electronic memory.',
        sections: [
          {
            title: '1. The Memory Dilemma',
            content: 'Computer architects face an immutable physical reality: memory technology that is fast enough to keep up with the CPU core (sub-nanosecond) is prohibitively expensive and power-hungry per bit. Conversely, memory that is cheap enough to store gigabytes is hundreds of times slower than the CPU clock.'
          },
          {
            title: '2. Primary vs Secondary Memory',
            content: '• Primary Memory: Directly addressable by the CPU over system buses (RAM, ROM, Registers). Volatile (loses data on power down, except ROM).\n• Secondary Storage: Non-volatile, high-capacity, block-based magnetic or flash storage (SSDs, Hard Drives). Must be loaded into RAM before execution.'
          }
        ]
      },
      diagramType: 'memory_hierarchy',
      workedExamples: [
        {
          title: 'Memory Speed vs Capacity Trade-off',
          problem: 'Compare the capacity and latency of typical CPU registers (64 bytes, 0.5 ns), SRAM cache (16 MB, 1.5 ns), DRAM main memory (32 GB, 60 ns), and NVMe SSD (2 TB, 50,000 ns).',
          steps: [
            'Notice that each step down in the hierarchy increases capacity by orders of magnitude while increasing latency by orders of magnitude.',
            'DRAM is 120× slower than registers; SSD is 100,000× slower than registers.'
          ],
          solution: 'No single memory technology satisfies all constraints; a multi-tiered hierarchy is required.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Memory systems balance access speed, storage capacity, and manufacturing cost.',
          'Primary memory is byte-addressable by the CPU; secondary storage is block-based.',
          'CoreLab simulates an 8-bit Harvard memory system with 256 bytes of physical RAM.'
        ],
        terminology: [
          { term: 'Volatile Memory', definition: 'Memory that requires continuous electric power to retain stored bits (e.g., SRAM, DRAM).' },
          { term: 'Non-Volatile Memory', definition: 'Memory that retains stored data even when electrical power is disconnected (e.g., ROM, Flash, SSD).' }
        ]
      },
      quiz: [
        {
          question: 'What happens to the data stored in volatile memory when the computer loses electrical power?',
          options: [
            'All stored bits are lost immediately',
            'Data is automatically backed up to ROM',
            'Bits are permanently burned into silicon',
            'Data remains intact for up to 10 years'
          ],
          correctAnswerIndex: 0,
          explanation: 'Volatile memory (like SRAM and DRAM) requires continuous electrical power to maintain its transistor charge states.'
        }
      ]
    },
    {
      id: 'mod-05-les-02',
      moduleId: 'mod-05',
      lessonNumber: 2,
      title: 'RAM and ROM',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Differentiate between Random-Access Memory (RAM) and Read-Only Memory (ROM).',
        'Analyze non-volatile ROM variants: Mask ROM, PROM, EPROM, and EEPROM/Flash.',
        'Trace the role of ROM in firmware booting and Harvard instruction storage.'
      ],
      theory: {
        introduction: 'Random-Access Memory (RAM) and Read-Only Memory (ROM) represent the two fundamental branches of semiconductor primary memory.',
        sections: [
          {
            title: '1. What Does "Random-Access" Really Mean?',
            content: 'The term "Random-Access" means that any arbitrary memory cell can be accessed in the EXACT same amount of time regardless of its physical location. This contrasts with sequential access media (such as magnetic tape) where accessing cell 10,000 requires winding past cells 1 to 9,999.'
          },
          {
            title: '2. ROM Technologies and Firmware',
            content: '• Mask ROM: Programmed during silicon fabrication; permanently unalterable.\n• PROM: Field-programmable once by blowing microscopic electrical fuses.\n• EPROM: UV-erasable; features a clear quartz crystal window over the silicon die (modeled in CoreLab Instruction Memory!).\n• EEPROM / Flash: Electrically erasable in-circuit; powers modern computer BIOS and firmware.'
          }
        ]
      },
      diagramType: 'functional_units',
      workedExamples: [
        {
          title: 'Boot Strapping from ROM',
          problem: 'When a computer powers on, all RAM contents are blank and random. How does the CPU begin executing instructions?',
          steps: [
            'Upon hardware reset, the Program Counter (PC) is hardwired to a designated reset vector (e.g., 0x0000 in CoreLab or 0xFFFFFFF0 in x86).',
            'This address maps directly to non-volatile ROM/Flash holding the BIOS or initial bootloader.',
            'The CPU fetches initial instructions from ROM, initializes hardware, tests RAM, and boots the operating system.'
          ],
          solution: 'Non-volatile ROM provides the immutable initial bootstrap code necessary to bring the system to life.'
        }
      ],
      summary: {
        keyTakeaways: [
          'RAM is read/write and volatile; ROM is read-only during normal execution and non-volatile.',
          'Random-access guarantees constant-time O(1) access to any address.',
          'In CoreLab Harvard architecture, ROM holds program instructions and RAM holds runtime variables.'
        ],
        terminology: [
          { term: 'Random-Access', definition: 'The property that any memory location can be accessed in equal time regardless of address.' },
          { term: 'EPROM', definition: 'Erasable Programmable Read-Only Memory that can be cleared by exposure to intense ultraviolet light.' }
        ]
      },
      quiz: [
        {
          question: 'Why is ROM used to store the computer\'s initial boot code (BIOS/firmware)?',
          options: [
            'Because it retains instructions permanently even when the computer is turned off',
            'Because it is ten times faster than internal CPU registers',
            'Because it automatically generates clock pulses',
            'Because it compresses data using zip algorithms'
          ],
          correctAnswerIndex: 0,
          explanation: 'ROM is non-volatile; it holds the permanent bootstrap code needed when the machine powers up from a cold state.'
        }
      ]
    },
    {
      id: 'mod-05-les-03',
      moduleId: 'mod-05',
      lessonNumber: 3,
      title: 'SRAM and DRAM',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Compare the electronic cell designs of Static RAM (6T SRAM) and Dynamic RAM (1T1C DRAM).',
        'Understand why DRAM requires periodic refresh cycles while SRAM does not.',
        'Analyze density, speed, and cost trade-offs in modern computing.'
      ],
      theory: {
        introduction: 'Virtually all read/write memory in computing is either Static RAM (SRAM) or Dynamic RAM (DRAM). Understanding their transistor-level differences explains why computers have fast caches and larger main memory.',
        sections: [
          {
            title: '1. Static RAM (SRAM) — 6 Transistors (6T)',
            content: 'SRAM stores each bit using a bistable latch consisting of 4 cross-coupled CMOS inverters and 2 access transistors (6T cell). As long as DC power is supplied, the latch retains its bit indefinitely without refreshing. SRAM is blazing fast (~1–5 ns) but occupies significant silicon area, making it ideal for CPU caches and small embedded memories (like CoreLab 256-Byte Data RAM).'
          },
          {
            title: '2. Dynamic RAM (DRAM) — 1 Transistor, 1 Capacitor (1T1C)',
            content: 'DRAM stores each bit as an electrical charge on a microscopic capacitor gated by a single transistor (1T1C cell). Because a single cell requires only 1 transistor, DRAM is extremely dense and cheap per gigabyte. However, capacitors leak charge through parasitic resistance in milliseconds. Therefore, DRAM requires periodic Refresh Cycles: reading every row and recharging the capacitors thousands of times per second.'
          }
        ]
      },
      diagramType: 'memory_hierarchy',
      workedExamples: [
        {
          title: 'Silicon Density Comparison',
          problem: 'If a 1T1C DRAM cell occupies 6F² of silicon area and a 6T SRAM cell occupies 120F² of silicon area, calculate the density advantage of DRAM.',
          steps: [
            'Area ratio = 120F² / 6F² = 20×.',
            'A silicon die of given size can hold approximately 20 times more DRAM bits than SRAM bits.'
          ],
          solution: 'DRAM has a 20× density advantage, which is why main memory uses DRAM while fast on-chip caches use SRAM.'
        }
      ],
      summary: {
        keyTakeaways: [
          'SRAM uses 6T latches: fast, expensive, no refresh required (used for caches and CoreLab RAM).',
          'DRAM uses 1T1C capacitors: dense, cheap, requires periodic refresh (used for main memory).',
          'DRAM refresh creates periodic latency stalls.'
        ],
        terminology: [
          { term: 'Dynamic RAM (DRAM)', definition: 'Memory storing bits on capacitors that must be refreshed periodically.' },
          { term: 'Static RAM (SRAM)', definition: 'Memory using bistable flip-flop latches that retain data continuously without refresh.' },
          { term: 'Refresh Cycle', definition: 'The periodic reading and rewriting of DRAM rows to restore leaked capacitor charge.' }
        ]
      },
      quiz: [
        {
          question: 'Why does Dynamic RAM (DRAM) require periodic refresh cycles?',
          options: [
            'Because the storage capacitors slowly leak their electrical charge over time',
            'To synchronize with the hard drive spindle motor',
            'Because the transistors burn out if left on',
            'To erase old files automatically'
          ],
          correctAnswerIndex: 0,
          explanation: 'DRAM bits are stored on tiny capacitors that leak charge within milliseconds; refresh circuitry recharges them.'
        }
      ]
    },
    {
      id: 'mod-05-les-04',
      moduleId: 'mod-05',
      lessonNumber: 4,
      title: 'Memory Addressing and Memory Operations',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand memory word organization, byte addressability, and row/column decoders.',
        'Trace the memory read cycle: Address Setup → Chip Select → Access Time → Data Output.',
        'Trace the memory write cycle: Address & Data Setup → Write Strobe → Storage.'
      ],
      theory: {
        introduction: 'Memory is structured internally as a two-dimensional grid of storage cells. Row and column decoders translate numeric binary addresses into physical row wordlines and column bitlines.',
        sections: [
          {
            title: '1. Memory Matrix and Address Decoders',
            content: 'In an 8-bit address space like CoreLab (256 bytes):\n• The 8-bit address A[7:0] is split: upper nibble A[7:4] drives a 4-to-16 Row Decoder, activating 1 of 16 wordlines.\n• The lower nibble A[3:0] drives a 4-to-16 Column Decoder, selecting 1 of 16 columns of 8-bit words.\nThis reduces decoder logic from 256 individual line decoders to just two 4-to-16 decoders!'
          },
          {
            title: '2. Control Signals: CS, WE, OE',
            content: '• CS (Chip Select): Activates internal decoders and power amplifiers.\n• WE (Write Enable): When pulsed LOW, strobes data from MDR into the selected cell.\n• OE (Output Enable): When LOW, enables tristate buffers to drive cell data onto the bus.'
          }
        ]
      },
      diagramType: 'cpu_architecture',
      workedExamples: [
        {
          title: 'Memory Cell Coordinates in CoreLab',
          problem: 'In the CoreLab 256-Byte Data RAM, which row and column is activated when MAR holds address 0xB7 (183)?',
          steps: [
            'Hex address = 0xB7.',
            'Row address (Upper nibble) = 0xB = Row 11.',
            'Column address (Lower nibble) = 0x7 = Column 7.'
          ],
          solution: 'Address 0xB7 activates Row 11, Column 7 in the physical 16×16 RAM matrix.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Memory is organized as a 2D matrix of rows and columns.',
          'Row and column decoders exponentially reduce decoder gate count.',
          'CS, WE, and OE control pins manage access and prevent bus conflicts.'
        ],
        terminology: [
          { term: 'Wordline', definition: 'The horizontal conductor in a memory array activated by the row decoder to turn on access transistors.' },
          { term: 'Bitline', definition: 'The vertical conductor that carries data into or out of the storage cell.' }
        ]
      },
      quiz: [
        {
          question: 'What is the purpose of splitting a memory address into row and column components?',
          options: [
            'Exponentially reduces the number of decoder circuits required on the silicon chip',
            'Allows programs to run twice as fast',
            'Prevents power surges during thunderstorms',
            'Enables floating-point division'
          ],
          correctAnswerIndex: 0,
          explanation: 'A 2D matrix with row and column decoders requires far fewer logic gates than a 1D decoder for every individual word.'
        }
      ]
    },
    {
      id: 'mod-05-les-05',
      moduleId: 'mod-05',
      lessonNumber: 5,
      title: 'Memory Hierarchy',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Analyze the multi-level Memory Hierarchy pyramid from Registers to Secondary Storage.',
        'Understand the Principle of Locality: Temporal Locality vs Spatial Locality.',
        'Explain how the hierarchy creates the illusion of memory that is as fast as registers and as large as disk.'
      ],
      theory: {
        introduction: 'The Memory Hierarchy is one of the greatest architectural triumphs of computer engineering. It creates the illusion of an infinite, ultra-fast memory space at minimal cost.',
        sections: [
          {
            title: '1. The Memory Pyramid Levels',
            content: 'From top (fastest, smallest, costliest) to bottom:\n1. Internal Registers: 32–64 bytes, < 0.5 ns access, built directly into ALU datapath.\n2. L1 Cache: 32–64 KB per core, 1 ns access, SRAM on-die.\n3. L2 Cache: 512 KB–1 MB per core, 3–5 ns access, SRAM.\n4. L3 Cache: 16–64 MB shared, 10–15 ns access, SRAM.\n5. Main Memory: 16–128 GB, 50–70 ns access, DRAM.\n6. Secondary Storage: 1–8 TB, 50–100 µs (SSD) or 5–10 ms (HDD).'
          },
          {
            title: '2. The Principle of Locality',
            content: 'Caches work because real-world software exhibits two types of predictable behavior:\n• Temporal Locality (Locality in Time): If an address is accessed, it is likely to be accessed again in the near future (e.g., loop variables, function code).\n• Spatial Locality (Locality in Space): If an address is accessed, nearby contiguous addresses are likely to be accessed soon (e.g., sequential instruction execution, array traversals).'
          }
        ]
      },
      diagramType: 'memory_hierarchy',
      workedExamples: [
        {
          title: 'Locality in Code Analysis',
          problem: 'Analyze whether this loop exhibits temporal or spatial locality:\n`int sum = 0; for (int i = 0; i < 1000; i++) sum += array[i];`',
          steps: [
            'Variable `sum` and counter `i` are read and written in every iteration: TEMPORAL LOCALITY.',
            'The loop instructions themselves are fetched repeatedly: TEMPORAL LOCALITY.',
            'Elements `array[i]` are stored consecutively in memory and accessed in sequential order: SPATIAL LOCALITY.'
          ],
          solution: 'Both temporal locality (variables and code) and spatial locality (array elements) are heavily exhibited.'
        }
      ],
      summary: {
        keyTakeaways: [
          'The memory hierarchy exploits temporal and spatial locality.',
          'Small, fast caches service ~95% of memory requests.',
          'CoreLab represents the foundational baseline: direct register and single-level RAM interfacing.'
        ],
        terminology: [
          { term: 'Temporal Locality', definition: 'The tendency of a processor to access memory locations that have been recently used.' },
          { term: 'Spatial Locality', definition: 'The tendency of a processor to access memory locations physically adjacent to recently accessed addresses.' }
        ]
      },
      quiz: [
        {
          question: 'Accessing consecutive elements in an array one after another is a primary example of which concept?',
          options: [
            'Spatial Locality',
            'Temporal Locality',
            'Virtual Memory Translation',
            'Direct Memory Access'
          ],
          correctAnswerIndex: 0,
          explanation: 'Spatial locality refers to accessing memory locations adjacent to recently accessed addresses.'
        }
      ]
    },
    {
      id: 'mod-05-les-06',
      moduleId: 'mod-05',
      lessonNumber: 6,
      title: 'Cache Memory',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand the architecture of Cache Memory: Cache Lines, Tags, Indices, and Offsets.',
        'Compare cache placement policies: Direct-Mapped, Set-Associative, and Fully-Associative.',
        'Analyze cache write policies: Write-Through vs Write-Back.'
      ],
      theory: {
        introduction: 'Cache memory is a small, ultra-fast SRAM buffer positioned directly between the CPU core and main memory to intercept data requests and accelerate execution.',
        sections: [
          {
            title: '1. Cache Line Organisation',
            content: 'Memory is not transferred into cache byte-by-byte; instead, entire Cache Blocks or Cache Lines (typically 64 bytes) are transferred together to exploit spatial locality.\nA cache entry stores:\n• Tag: The upper address bits proving which memory block currently resides in this line.\n• Data Block: The actual bytes from main memory.\n• Valid Bit: Indicates whether the line contains valid data.\n• Dirty Bit: (For write-back caches) Indicates whether the data was modified by the CPU and must be written to RAM.'
          },
          {
            title: '2. Placement Policies',
            content: '• Direct-Mapped: Each memory block maps to exactly ONE specific cache line (Index = Block % NumLines). Simplest hardware, but prone to conflict misses.\n• Set-Associative: A memory block can map to any of N lines within a specific set (e.g., 2-way, 4-way, 8-way).\n• Fully-Associative: A memory block can reside in ANY cache line. Requires associative search comparators across all lines.'
          }
        ]
      },
      diagramType: 'cache_organisation',
      interactiveDemoType: 'cache_replacement',
      workedExamples: [
          {
            title: 'Direct-Mapped Cache Address Breakdown',
            problem: 'A computer has 32-bit byte addresses and a 64 KB direct-mapped cache with 64-byte blocks. Determine the bit widths of the Offset, Index, and Tag fields.',
          steps: [
            'Block Size = 64 bytes = 2⁶ bytes → Offset = 6 bits.',
            'Number of Cache Lines = Total Cache Size / Block Size = 64 KB / 64 B = 65,536 / 64 = 1,024 lines = 2¹⁰ lines → Index = 10 bits.',
            'Tag = Total Address Bits - (Index + Offset) = 32 - (10 + 6) = 32 - 16 = 16 bits.'
          ],
          solution: 'Address partition: Tag = 16 bits, Index = 10 bits, Offset = 6 bits.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Cache lines transfer blocks of data (e.g. 64B) to exploit spatial locality.',
          'Address bits are partitioned into Tag, Index, and Offset fields.',
          'Set-associative caches balance conflict miss reduction with hardware comparator complexity.'
        ],
        terminology: [
          { term: 'Cache Line', definition: 'The basic unit of data storage and transfer in a cache, typically 32 or 64 bytes.' },
          { term: 'Tag', definition: 'Upper address bits stored in a cache line to verify whether it matches the requested address.' }
        ]
      },
      quiz: [
        {
          question: 'In a cache address breakdown, what is the role of the Index field?',
          options: [
            'Selects the specific cache set or line to check',
            'Selects the specific byte within a cache block',
            'Verifies whether the data belongs to the operating system',
            'Determines the clock frequency of the processor'
          ],
          correctAnswerIndex: 0,
          explanation: 'The Index bits are used to address and select the specific row/set in the cache memory array.'
        }
      ]
    },
    {
      id: 'mod-05-les-07',
      moduleId: 'mod-05',
      lessonNumber: 7,
      title: 'Cache Hit and Cache Miss',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Define Cache Hit, Cache Miss, Hit Rate, and Miss Penalty.',
        'Analyze the 3 Cs of Cache Misses: Compulsory, Capacity, and Conflict misses.',
        'Calculate Average Memory Access Time (AMAT): AMAT = Hit Time + (Miss Rate × Miss Penalty).'
      ],
      theory: {
        introduction: 'The effectiveness of a cache system is evaluated by its Hit Rate—the proportion of memory accesses satisfied directly by the cache without accessing slow main memory.',
        sections: [
          {
            title: '1. The Average Memory Access Time (AMAT) Formula',
            content: 'The canonical metric for memory performance is:\nAMAT = Hit Time + (Miss Rate × Miss Penalty)\nWhere:\n• Hit Time: Time required to deliver data from the cache on a hit.\n• Miss Rate: Fraction of accesses that miss the cache (1 - Hit Rate).\n• Miss Penalty: Additional latency required to fetch the missing block from main memory and install it in cache.'
          },
          {
            title: '2. The 3 Cs of Cache Misses',
            content: '• Compulsory (Cold) Miss: First access to a memory block. Unavoidable unless prefetched.\n• Capacity Miss: The cache cannot hold all blocks needed by the active program working set.\n• Conflict (Collision) Miss: Multiple active blocks map to the same set in a direct-mapped or set-associative cache, evicting each other.'
          }
        ]
      },
      diagramType: 'cache_organisation',
      interactiveDemoType: 'cache_calc',
      workedExamples: [
        {
          title: 'AMAT Calculation',
          problem: 'A processor has an L1 cache with a Hit Time of 1.0 ns, a Miss Rate of 5% (0.05), and a Main Memory Miss Penalty of 80 ns. Calculate the AMAT.',
          steps: [
            'AMAT = Hit Time + (Miss Rate × Miss Penalty)',
            'AMAT = 1.0 ns + (0.05 × 80 ns)',
            'AMAT = 1.0 ns + 4.0 ns = 5.0 ns.'
          ],
          solution: 'Average Memory Access Time is 5.0 ns (a 16× speedup over direct 80 ns DRAM access!).'
        }
      ],
      summary: {
        keyTakeaways: [
          'High hit rates (>95%) are essential for high CPU throughput.',
          'AMAT quantifies the real-world latency experienced by the processor.',
          'Cache misses fall into Compulsory, Capacity, and Conflict categories.'
        ],
        terminology: [
          { term: 'Hit Rate', definition: 'The fraction of memory accesses satisfied directly from the cache.' },
          { term: 'Miss Penalty', definition: 'The additional time required to fetch a block from lower levels of the memory hierarchy upon a cache miss.' }
        ]
      },
      quiz: [
        {
          question: 'What is a Compulsory (or Cold) cache miss?',
          options: [
            'A miss that occurs the very first time a memory block is accessed',
            'A miss caused by the CPU operating at freezing temperatures',
            'A miss caused by two blocks competing for the same set',
            'A miss that occurs when power is disconnected'
          ],
          correctAnswerIndex: 0,
          explanation: 'Compulsory misses occur on the very first access to a block when the cache is cold/empty.'
        }
      ]
    },
    {
      id: 'mod-05-les-08',
      moduleId: 'mod-05',
      lessonNumber: 8,
      title: 'Virtual Memory Fundamentals',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand Virtual Memory as an abstraction that provides memory protection and isolated address spaces.',
        'Analyze Paging, Virtual Addresses, Physical Addresses, and Page Tables.',
        'Understand the role of the Translation Lookaside Buffer (TLB) and Page Faults.'
      ],
      theory: {
        introduction: 'In modern multi-tasking operating systems, programs do not access physical memory directly. Instead, every process is given the illusion of owning its own private, contiguous virtual address space.',
        sections: [
          {
            title: '1. Virtual to Physical Address Translation',
            content: 'Virtual memory divides both virtual address space and physical RAM into fixed-size chunks called Pages (typically 4 KB):\n• Virtual Page Number (VPN) is mapped by a hardware Memory Management Unit (MMU) using a Page Table into a Physical Frame Number (PFN).\n• Page Offset remains unchanged because byte alignment within a page is identical.'
          },
          {
            title: '2. The Translation Lookaside Buffer (TLB)',
            content: 'Looking up a page table in RAM for every single instruction would double memory latency. To prevent this, the CPU contains a specialized hardware cache called the Translation Lookaside Buffer (TLB) that caches recent virtual-to-physical translations for single-cycle lookup.'
          }
        ]
      },
      diagramType: 'memory_hierarchy',
      workedExamples: [
        {
          title: 'Virtual Page Address Translation',
          problem: 'With 4 KB pages (2¹² bytes = 12-bit offset), virtual address 0x0000 5A1C is translated by a page table mapping VPN 5 to PFN 12 (0x0C). What is the resulting physical memory address?',
          steps: [
            'Virtual Address = 0x0000 5A1C.',
            'Offset (lower 12 bits) = 0xA1C.',
            'VPN (Virtual Page Number) = 0x5.',
            'Page Table maps VPN 0x5 to PFN 0x0C.',
            'Concatenate PFN with Offset: 0x0C and 0xA1C → 0x0000 CA1C.'
          ],
          solution: 'Physical address = 0x0000 CA1C.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Virtual memory isolates processes and prevents unauthorized memory snooping.',
          'The MMU translates Virtual Page Numbers (VPN) to Physical Frame Numbers (PFN).',
          'The TLB accelerates address translation from multiple cycles to a single cycle.'
        ],
        terminology: [
          { term: 'Page Fault', definition: 'A hardware interrupt triggered when an accessed virtual page is not currently present in physical RAM.' },
          { term: 'Translation Lookaside Buffer (TLB)', definition: 'A dedicated hardware cache inside the CPU that stores recent virtual-to-physical address mappings.' }
        ]
      },
      quiz: [
        {
          question: 'What happens when a program accesses a virtual page that has been paged out to disk?',
          options: [
            'A Page Fault exception is triggered, and the OS loads the page from disk into RAM',
            'The computer immediately shuts down',
            'The processor deletes the file',
            'The data is permanently lost'
          ],
          correctAnswerIndex: 0,
          explanation: 'A Page Fault causes the hardware to trap into the operating system kernel, which fetches the required page from disk.'
        }
      ]
    },
    {
      id: 'mod-05-les-09',
      moduleId: 'mod-05',
      lessonNumber: 9,
      title: 'Input/Output Organisation',
      estimatedTime: '20 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand how peripherals communicate with the CPU across I/O interfaces.',
        'Compare Memory-Mapped I/O with Isolated (Port-Mapped) I/O.',
        'Analyze Programmed I/O (Polling) and its CPU utilization bottlenecks.'
      ],
      theory: {
        introduction: 'Peripherals (keyboards, network cards, displays, disks) operate at vastly different speeds, voltage levels, and data formats from the CPU core. Dedicated I/O interfaces buffer and translate these exchanges.',
        sections: [
          {
            title: '1. Memory-Mapped I/O vs Isolated I/O',
            content: '• Memory-Mapped I/O: Peripheral control and data registers share the same address space as RAM. Standard `LOAD` and `STORE` instructions read and write peripheral registers (used by ARM, RISC-V, and CoreLab).\n• Isolated (Port-Mapped) I/O: Peripherals have a separate address space and require dedicated instructions (e.g. `IN` and `OUT` in x86).'
          },
          {
            title: '2. Programmed I/O (Busy-Waiting / Polling)',
            content: 'In Programmed I/O, the CPU repeatedly reads a peripheral status register in a tight loop waiting for it to indicate ready. This wastes millions of clock cycles that could have executed useful software.'
          }
        ]
      },
      diagramType: 'functional_units',
      workedExamples: [
        {
          title: 'Memory-Mapped I/O in CoreLab',
          problem: 'Assume Data RAM address 0xFF is mapped to an output display register. What instruction writes the character byte in R0 to the display?',
          steps: [
            'In Memory-Mapped I/O, writing to the I/O address uses standard memory instructions.',
            'Instruction: `STORE [0xFF], R0`.',
            'Hardware decoders recognize address 0xFF and route the data byte to the display controller.'
          ],
          solution: '`STORE [0xFF], R0` communicates with the peripheral transparently.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Memory-mapped I/O treats peripheral registers as ordinary memory addresses.',
          'Polling ties up the CPU in wasteful busy-wait loops.',
          'Interrupts and DMA were invented to free the CPU from polling.'
        ],
        terminology: [
          { term: 'Memory-Mapped I/O', definition: 'A scheme where I/O device registers are mapped directly into the CPU memory address space.' },
          { term: 'Polling', definition: 'The continuous interrogation of a peripheral status register by the CPU to detect readiness.' }
        ]
      },
      quiz: [
        {
          question: 'What is the main drawback of Programmed I/O (Polling)?',
          options: [
            'The CPU wastes massive amounts of processing time in busy-waiting loops',
            'It requires liquid nitrogen cooling',
            'It can only handle binary 0s, not 1s',
            'It permanently damages the keyboard'
          ],
          correctAnswerIndex: 0,
          explanation: 'Polling requires the CPU to sit in a continuous loop checking status bits, preventing it from performing useful computation.'
        }
      ]
    },
    {
      id: 'mod-05-les-10',
      moduleId: 'mod-05',
      lessonNumber: 10,
      title: 'Interrupts',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand Interrupts as asynchronous hardware notifications that free the CPU from polling.',
        'Trace the Interrupt Service Routine (ISR) lifecycle: Context Save → Handler → Context Restore.',
        'Distinguish between Maskable Interrupts (IRQ) and Non-Maskable Interrupts (NMI).'
      ],
      theory: {
        introduction: 'An interrupt is an electrical signal sent by hardware to the CPU asserting that an event requires immediate attention. Instead of the CPU constantly asking "Are you ready?" (polling), the device notifies the CPU when ready.',
        sections: [
          {
            title: '1. The Interrupt Lifecycle',
            content: '1. Device asserts the Interrupt Request (INTR) line.\n2. The CPU finishes executing its current instruction.\n3. The CPU saves its current state (Program Counter and Flags pushed to Stack).\n4. The CPU loads the address of the Interrupt Service Routine (ISR) from the Interrupt Vector Table.\n5. The ISR executes, servicing the peripheral.\n6. The `IRET` instruction restores the saved PC and flags, seamlessly resuming the interrupted program.'
          }
        ]
      },
      diagramType: 'fetch_decode_execute',
      workedExamples: [
        {
          title: 'Context Saving during Interrupt',
          problem: 'Why must the CPU save the Status Flags and general-purpose registers before executing an Interrupt Service Routine?',
          steps: [
            'The interrupted program was in the middle of executing code that depended on current register values and flag states (e.g. following a CMP instruction before a JZ).',
            'The ISR contains its own arithmetic and logic instructions that will overwrite registers and flags.',
            'If state were not saved and restored, the interrupted application would resume with corrupted variables and misbehave.'
          ],
          solution: 'Context saving preserves the exact architectural state so the interrupted program resumes transparently.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Interrupts replace wasteful polling with event-driven hardware execution.',
          'The CPU completes the current instruction before servicing an interrupt.',
          'Context saving (saving PC and flags) guarantees transparent program resumption.'
        ],
        terminology: [
          { term: 'Interrupt Service Routine (ISR)', definition: 'A specialized software function executed by the CPU in response to a hardware interrupt.' },
          { term: 'Interrupt Vector Table', definition: 'An array of memory addresses mapping interrupt numbers to their respective ISR handlers.' }
        ]
      },
      quiz: [
        {
          question: 'When an interrupt signal arrives, when does the CPU begin servicing it?',
          options: [
            'Immediately after completing the currently executing instruction',
            'Instantly in the middle of the current micro-operation',
            'Only after the computer is rebooted',
            'At midnight every 24 hours'
          ],
          correctAnswerIndex: 0,
          explanation: 'Processors complete the current machine instruction to leave registers in a clean, consistent architectural state before jumping to the ISR.'
        }
      ]
    },
    {
      id: 'mod-05-les-11',
      moduleId: 'mod-05',
      lessonNumber: 11,
      title: 'Direct Memory Access (DMA)',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Understand Direct Memory Access (DMA) as a hardware technique for high-speed bulk data transfers.',
        'Analyze why transferring bulk data through CPU registers creates a major bottleneck.',
        'Trace the role of a DMA Controller (DMAC): Bus Mastership, Cycle Stealing, and Burst Mode.'
      ],
      theory: {
        introduction: 'For high-speed devices like network cards and NVMe disks, transferring gigabytes of data byte-by-byte through CPU registers would saturate the processor and starve user applications.',
        sections: [
          {
            title: '1. The Problem with CPU-Mediated Transfer',
            content: 'Transferring 1 MB without DMA requires:\n`LOAD R0, [Disk_Port]` followed by `STORE [RAM_Addr], R0` repeated 1,000,000 times! The CPU executes 2 million memory cycles doing mindless byte copying.'
          },
          {
            title: '2. The DMA Controller (DMAC)',
            content: 'A DMA Controller is a specialized hardware coprocessor. The CPU programs the DMAC with:\n1. Starting source address.\n2. Starting destination address.\n3. Byte transfer count.\nThe DMAC requests bus mastership (HOLD), transfers data directly between peripheral and RAM at full bus wire speed, and fires an interrupt to notify the CPU only when the entire bulk transfer is complete.'
          }
        ]
      },
      diagramType: 'functional_units',
      workedExamples: [
        {
          title: 'DMA Efficiency Gain',
          problem: 'A network card receives 10 MB/s. Transferring each byte via CPU polling requires 20 CPU cycles. A 2 GHz CPU has 2 × 10⁹ cycles/sec. What percentage of CPU time is consumed with polling vs DMA?',
          steps: [
            'Polling: 10,000,000 bytes × 20 cycles = 200,000,000 cycles/sec.',
            'CPU utilization = 200 × 10⁶ / 2 × 10⁹ = 10% of entire CPU time lost to moving network bytes!',
            'With DMA: CPU spends ~50 cycles initializing DMAC registers and ~100 cycles handling completion interrupt. Total CPU time ≈ 0.0001%!'
          ],
          solution: 'DMA frees 99.99% of CPU processing capacity for real computation.'
        }
      ],
      summary: {
        keyTakeaways: [
          'DMA transfers data directly between peripherals and memory without CPU intervention.',
          'The DMA Controller becomes temporary Bus Master.',
          'DMA is essential for high-throughput networking, disk I/O, and graphics.'
        ],
        terminology: [
          { term: 'Direct Memory Access (DMA)', definition: 'A hardware mechanism allowing peripherals to read/write system memory directly without routing data through the CPU.' },
          { term: 'Cycle Stealing', definition: 'A DMA transfer mode where the DMAC grabs single clock cycles from the CPU to interleave transfers without stalling execution.' }
        ]
      },
      quiz: [
        {
          question: 'What is the primary benefit of Direct Memory Access (DMA)?',
          options: [
            'Allows high-speed peripherals to transfer bulk data directly to RAM without wasting CPU cycles',
            'Eliminates the need for physical RAM chips',
            'Makes the monitor display higher resolution',
            'Inverts the bits to save electricity'
          ],
          correctAnswerIndex: 0,
          explanation: 'DMA offloads bulk data movement from the CPU, allowing the processor to continue executing application code simultaneously.'
        }
      ]
    }
  ]
};
