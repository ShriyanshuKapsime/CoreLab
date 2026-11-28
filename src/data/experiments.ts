export interface Experiment {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  learningObjective: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedDuration: string;
  code: string;
  expectedOutcome: string;
  tags: string[];
  iconName?: 'plus' | 'shuffle' | 'rotate-ccw' | 'clipboard' | 'x' | 'trophy' | 'database' | 'cpu';
}

export const EXPERIMENTS: Experiment[] = [
  {
    id: 'exp-01',
    number: '01',
    title: 'Add Two Numbers',
    iconName: 'plus',
    shortDescription: 'Loads two numbers into registers, computes their sum via the ALU, and stores the result into Data RAM.',
    learningObjective: 'Observe how operand values move from immediate instructions into registers, how the ALU adds them, and how the resulting sum is stored into Data RAM address 0x30.',
    difficulty: 'Beginner',
    estimatedDuration: '3-5 min',
    code: `; Add Two Numbers & Commit to Data RAM
MOV R0, 18        ; Load value 18 into register R0
MOV R1, 24        ; Load value 24 into register R1
ADD R0, R1        ; ALU: R0 = 18 + 24 = 42 (0x2A)
STORE [0x30], R0  ; Store sum (42) into Data RAM address 0x30
LOAD R2, [0x30]   ; Read back stored sum from RAM into R2
HALT              ; Terminate execution`,
    expectedOutcome: 'Register R0 holds the sum (42 / 0x2A), R1 retains 24, Data RAM[0x30] stores 42, and R2 verifies the read.',
    tags: ['ALU', 'Registers', 'ADD', 'RAM', 'STORE'],
  },
  {
    id: 'exp-cond-jump',
    number: '02',
    title: 'Conditional Jump',
    iconName: 'shuffle',
    shortDescription: 'Tests numerical equality and conditionally branches execution using the Zero Status Flag (Z=1).',
    learningObjective: 'Trace how ALU subtraction updates the Zero Flag, and how the Control Unit decodes JZ to branch execution to a labeled address.',
    difficulty: 'Intermediate',
    estimatedDuration: '4-6 min',
    code: `; Conditional Jump: Equality Test & Branching
MOV R0, 15        ; Initialize R0 with value 15
MOV R1, 15        ; Initialize R1 with value 15
SUB R0, R1        ; 15 - 15 = 0 (Sets Zero Flag Z=1)
JZ matched        ; If Zero Flag is 1, branch to 'matched'
MOV R2, 0         ; (Branch not taken - skipped)
HALT              ; Terminate
matched:
MOV R2, 1         ; R2 = 1 confirms branch condition matched
STORE [0x10], R2  ; Save success flag to Data RAM address 0x10
HALT              ; Complete`,
    expectedOutcome: 'SUB produces 0, setting the Zero Flag (Z=1). JZ takes the branch to matched:, setting R2=1 and RAM[0x10]=1.',
    tags: ['Branching', 'JZ', 'Flags', 'Zero Flag', 'Control Flow'],
  },
  {
    id: 'exp-countdown',
    number: '03',
    title: 'Countdown Loop',
    iconName: 'rotate-ccw',
    shortDescription: 'Implements an iterative loop that decrements a counter and accumulates the sum (5 + 4 + 3 + 2 + 1).',
    learningObjective: 'Observe program loop iteration governed by DEC and JNZ, watching register values update until the counter reaches zero.',
    difficulty: 'Intermediate',
    estimatedDuration: '5-7 min',
    code: `; Countdown Loop: Accumulate 5 + 4 + 3 + 2 + 1
MOV R0, 5         ; Set loop counter to 5
MOV R1, 0         ; Initialize accumulator sum R1 to 0
count_loop:
ADD R1, R0        ; Accumulate current counter into R1
DEC R0            ; Decrement counter R0
JNZ count_loop    ; Loop while R0 != 0 (Zero Flag is 0)
STORE [0x20], R1  ; Store final accumulated sum (15 / 0x0F) in RAM
HALT              ; Finished: R1 = 15, R0 = 0`,
    expectedOutcome: 'Loop iterates 5 times. R1 accumulates 15 (5+4+3+2+1). When R0 reaches 0, Z=1 and execution exits, storing 15 to RAM[0x20].',
    tags: ['Loops', 'DEC', 'JNZ', 'Accumulator', 'RAM'],
  },
  {
    id: 'exp-02',
    number: '04',
    title: 'Register Transfer',
    iconName: 'clipboard',
    shortDescription: 'Demonstrates data movement between registers across the internal data bus and backing up values to Data RAM.',
    learningObjective: 'Understand how the internal data bus directs values between distinct registers and into Data RAM without modifying unaddressed components.',
    difficulty: 'Beginner',
    estimatedDuration: '4-6 min',
    code: `; Register Transfer & Memory Backup
MOV R0, 45        ; Initialize R0 with value 45
MOV R1, 90        ; Initialize R1 with value 90
STORE [0x05], R0  ; Back up initial R0 (45) to Data RAM[0x05]
MOV R2, R0        ; Copy R0 into intermediate register R2
MOV R0, R1        ; Copy R1 value (90) into R0
MOV R1, R2        ; Copy saved R2 value (45) into R1
MOV ACC, R0       ; Route final R0 value to Accumulator
HALT              ; Terminate execution`,
    expectedOutcome: 'Registers R0 and R1 cleanly exchange values (R0=90, R1=45), ACC mirrors R0 (90), and RAM[0x05] holds the initial 45.',
    tags: ['Registers', 'Data Transfer', 'Internal Bus', 'ACC', 'RAM'],
  },
  {
    id: 'exp-mult',
    number: '05',
    title: 'Multiplication',
    iconName: 'x',
    shortDescription: 'Executes integer multiplication (6 × 7 = 42) via repeated addition using a register loop and stores product in RAM.',
    learningObjective: 'Understand how low-level processors perform arithmetic multiplication without dedicated hardware multipliers using iterative additions.',
    difficulty: 'Advanced',
    estimatedDuration: '6-8 min',
    code: `; Multiplication via Repeated Addition (6 * 7 = 42)
MOV R0, 6         ; Multiplicand = 6
MOV R1, 7         ; Multiplier / Counter = 7
MOV R2, 0         ; Product accumulator = 0
mult_step:
ADD R2, R0        ; Add multiplicand to running product
DEC R1            ; Decrement multiplier count
JNZ mult_step     ; Repeat while counter != 0
STORE [0x25], R2  ; Store product (42 / 0x2A) into RAM address 0x25
HALT              ; Multiplication finished: R2 = 42`,
    expectedOutcome: 'ALU adds 6 seven times. Register R2 holds product 42, which is committed to Data RAM[0x25].',
    tags: ['Multiplication', 'ALU', 'Loops', 'RAM', 'Arithmetic'],
  },
  {
    id: 'exp-find-max',
    number: '06',
    title: 'Find Max',
    iconName: 'trophy',
    shortDescription: 'Compares two numeric values loaded from Data RAM and stores the maximum value back into memory.',
    learningObjective: 'Trace memory load operations into registers, conditional branch logic based on arithmetic comparison, and committing the maximum to RAM.',
    difficulty: 'Advanced',
    estimatedDuration: '6-8 min',
    code: `; Find Max: Compare Two Numbers & Store Maximum
MOV R0, 48        ; Value A = 48
MOV R1, 75        ; Value B = 75
STORE [0x40], R0  ; Store Value A into RAM address 0x40
STORE [0x41], R1  ; Store Value B into RAM address 0x41
LOAD R2, [0x40]   ; Read back Value A (48) into R2
LOAD R3, [0x41]   ; Read back Value B (75) into R3
MOV ACC, R3       ; Assume B is max (ACC = 75)
SUB R2, R3        ; Compute A - B (48 - 75 = -27)
JZ max_found      ; If equal, jump to max_found
MOV ACC, R3       ; B is the larger number (75)
max_found:
STORE [0x42], ACC ; Store maximum (75 / 0x4B) into RAM[0x42]
HALT              ; Maximum found and written to RAM`,
    expectedOutcome: 'Values 48 and 75 are loaded from RAM. 75 is identified as the maximum and stored into Data RAM address 0x42.',
    tags: ['Comparison', 'Find Max', 'RAM', 'LOAD', 'STORE'],
  },
  {
    id: 'exp-03',
    number: '07',
    title: 'Memory Operations: RAM Load & Store',
    iconName: 'database',
    shortDescription: 'Demonstrates storing data in RAM via MAR/MDR and retrieving it using LOAD and STORE instructions.',
    learningObjective: 'Understand how the CPU interacts with main memory (RAM) via the Memory Address Register (MAR) and Memory Data Register (MDR) across the address and data buses.',
    difficulty: 'Intermediate',
    estimatedDuration: '5-7 min',
    code: `; Experiment 03: RAM Load & Store
MOV R0, 100        ; Load test value 100 into R0
STORE [0x20], R0   ; Store R0 (100) into RAM address 0x20 via MAR & MDR
MOV R1, 200        ; Load secondary test value 200 into R1
STORE [0x21], R1   ; Store R1 (200) into RAM address 0x21
LOAD R2, [0x20]    ; Read value at RAM[0x20] back into R2
ADD R2, R1         ; Add R1 (200) to loaded value (100) -> 300 mod 256 = 44 (C=1)
HALT               ; Terminate execution`,
    expectedOutcome: 'RAM[0x20] stores 100, RAM[0x21] stores 200. Register R2 loads 100 and computes 100 + 200 = 44 with Carry Flag (C=1).',
    tags: ['RAM', 'MAR', 'MDR', 'LOAD', 'STORE'],
  },
  {
    id: 'exp-04',
    number: '08',
    title: 'Fetch–Decode–Execute Cycle & Loop',
    iconName: 'cpu',
    shortDescription: 'Demonstrates how the CPU fetches, decodes, and executes instructions through a controlled loop with branching.',
    learningObjective: 'Trace how the Program Counter (PC) guides instruction fetch, how the Control Unit decodes branching conditions, and how flags govern execution flow.',
    difficulty: 'Intermediate',
    estimatedDuration: '5-8 min',
    code: `; Experiment 04: Fetch-Decode-Execute Cycle & Branching
MOV R0, 3       ; Set loop countdown counter to 3
MOV R1, 0       ; Initialize accumulator register R1 to 0
loop:
ADD R1, 10      ; Accumulate +10 in R1
DEC R0          ; Decrement loop counter R0
JNZ loop        ; If Zero Flag is 0, jump back to loop
HALT            ; Loop finished when R0 reaches 0`,
    expectedOutcome: 'Loop executes 3 times. R1 accumulates 30 (10 + 10 + 10). R0 decrements to 0, setting the Zero Flag (Z=1) to terminate the loop.',
    tags: ['F-D-E Cycle', 'Program Counter', 'Branching', 'JNZ', 'Flags'],
  },
  {
    id: 'exp-05',
    number: '09',
    title: '8-Bit Overflow & Status Flags',
    iconName: 'cpu',
    shortDescription: 'Demonstrates 8-bit arithmetic wrapping (255 + 1 = 0) and how Zero, Carry, and Negative flags are updated.',
    learningObjective: 'Understand the mathematical limits of an 8-bit architecture and how hardware status flags signal overflow, zero results, and negative signs.',
    difficulty: 'Intermediate',
    estimatedDuration: '4-6 min',
    code: `; Experiment 05: 8-Bit Overflow & Status Flags
MOV R0, 254     ; Initialize R0 near 8-bit maximum (255)
INC R0          ; Increment to 255 (Negative flag set: bit 7 is 1)
INC R0          ; 255 + 1 overflows to 0 (Carry=1, Zero=1)
MOV R1, 5       ; Load 5 into R1
SUB R1, 10      ; 5 - 10 = 251 (Negative=1, Carry/Borrow=1)
HALT            ; Terminate execution`,
    expectedOutcome: 'R0 wraps to 0 with Carry=1 and Zero=1. R1 wraps to 251 with Negative=1 and Carry=1 (borrow).',
    tags: ['Flags', 'Overflow', 'Carry Flag', 'Zero Flag'],
  },
];
