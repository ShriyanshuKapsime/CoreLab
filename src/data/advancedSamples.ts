export interface AdvancedSampleProgram {
  id: string;
  title: string;
  category: string;
  description: string;
  expectedOutcome: string;
  code: string;
}

export const ADVANCED_SAMPLE_PROGRAMS: AdvancedSampleProgram[] = [
  {
    id: 'sample-arithmetic',
    title: '1. Basic Arithmetic & Memory Store',
    category: 'Arithmetic',
    description: 'Loads immediate numbers into R0 and R1, computes addition in the ALU, writes result to RAM[50], and verifies by loading back into R2.',
    expectedOutcome: 'R0=42, R1=24, RAM[50]=42, R2=42. Zero=0, Carry=0.',
    code: `; CoreLab Advanced Sample: Basic Arithmetic
; Initialize operands
MOV R0, 18        ; Load decimal 18 into R0
MOV R1, 24        ; Load decimal 24 into R1

; ALU addition
ADD R0, R1        ; R0 = 18 + 24 = 42 (0x2A)

; Memory operations
STORE R0, 50      ; Write sum 42 into Data RAM address 50 (0x32)
LOAD R2, 50       ; Read back stored byte from RAM[50] into R2

HALT              ; Stop execution
`,
  },
  {
    id: 'sample-subtraction',
    title: '2. Subtraction & Borrow Handling',
    category: 'Arithmetic',
    description: 'Demonstrates 8-bit unsigned subtraction, borrow generation (Carry flag), and negative result representation in Two\'s Complement.',
    expectedOutcome: '5 - 10 = 251 (0xFB, -5 in signed 8-bit). Carry=1 (borrow), Negative=1 (bit 7 set).',
    code: `; CoreLab Advanced Sample: Subtraction & Borrow
MOV R0, 5         ; Load minuend (5) into R0
MOV R1, 10        ; Load subtrahend (10) into R1

; Subtraction with borrow
SUB R0, R1        ; R0 = 5 - 10 = -5 => 251 (0xFB) in 8-bit
                  ; Carry=1 (borrow occurred)
                  ; Negative=1 (MSB bit 7 is 1)

STORE R0, 0x15    ; Store result 251 at RAM[0x15]
HALT              ; Terminate execution
`,
  },
  {
    id: 'sample-logic',
    title: '3. Bitwise Logic Gates (AND, OR, XOR, NOT)',
    category: 'Logic',
    description: 'Exercises all bitwise logic gate operations in the ALU across binary bit patterns, demonstrating masking and bit inversion.',
    expectedOutcome: 'Exercises bitwise masking and toggling without altering arithmetic Carry or Overflow flags.',
    code: `; CoreLab Advanced Sample: Bitwise Logic Gates
MOV R0, 0xAA      ; Bit pattern 10101010b
MOV R1, 0x0F      ; Bitmask     00001111b

; Bitwise AND (mask low nibble)
AND R0, R1        ; R0 = 0xAA AND 0x0F = 0x0A (00001010b)

; Bitwise OR (combine bits)
MOV R2, 0x50      ; Bit pattern 01010000b
OR R0, R2         ; R0 = 0x0A OR 0x50 = 0x5A (01011010b)

; Bitwise XOR (toggle bits)
XOR R0, 0xFF      ; R0 = 0x5A XOR 0xFF = 0xA5 (10100101b)

; Bitwise Inversion
NOT R0            ; R0 = NOT 0xA5 = 0x5A (01011010b)

STORE R0, 0x30    ; Store final bitmask to RAM[0x30]
HALT
`,
  },
  {
    id: 'sample-reg-transfer',
    title: '4. Register Data Transfer & Swapping',
    category: 'Data Transfer',
    description: 'Transfers data between general-purpose registers (R0-R3) and Accumulator (ACC) via the 8-bit central internal bus.',
    expectedOutcome: 'Swaps values of R0 and R1 using R2 as temporary scratchpad; updates ACC.',
    code: `; CoreLab Advanced Sample: Register Transfer & Swap
MOV R0, 77        ; Initial value for R0 (0x4D)
MOV R1, 88        ; Initial value for R1 (0x58)

; Swap R0 and R1 using R2 as temporary holding register
MOV R2, R0        ; R2 = 77 (temporary backup)
MOV R0, R1        ; R0 = 88
MOV R1, R2        ; R1 = 77 (swap complete!)

; Copy to Accumulator
MOV ACC, R0       ; ACC = 88
ADD ACC, R1       ; ACC = 88 + 77 = 165 (0xA5)

HALT
`,
  },
  {
    id: 'sample-memory-modes',
    title: '5. Direct & Register Indirect Memory Access',
    category: 'Memory',
    description: 'Demonstrates both direct addressing [0x40] and register-indirect pointer addressing [R1] to simulate array indexing.',
    expectedOutcome: 'Initializes an array at RAM[0x40..0x42] using pointer indexing in R1.',
    code: `; CoreLab Advanced Sample: Direct & Pointer Indirect Memory
; Direct memory store
STORE [0x40], 100 ; RAM[0x40] = 100
STORE [0x41], 105 ; RAM[0x41] = 105
STORE [0x42], 110 ; RAM[0x42] = 110

; Indirect memory access using R1 as address pointer
MOV R1, 0x40      ; R1 points to base address 0x40
LOAD R0, [R1]     ; R0 = RAM[R1] = RAM[0x40] = 100

INC R1            ; R1 = 0x41 (advance pointer to next array element)
LOAD R2, [R1]     ; R2 = RAM[R1] = RAM[0x41] = 105

ADD R0, R2        ; R0 = 100 + 105 = 205
STORE R0, [0x50]  ; Store array sum in RAM[0x50]

HALT
`,
  },
  {
    id: 'sample-branching',
    title: '6. Conditional Branching (Equal vs Unequal)',
    category: 'Control Flow',
    description: 'Tests equality between two register values using subtraction and conditional jump (JZ / JNZ).',
    expectedOutcome: 'Subtracts equal numbers, detects Zero flag, and branches over the inequality handler.',
    code: `; CoreLab Advanced Sample: Conditional Branching
MOV R0, 35        ; First value
MOV R1, 35        ; Second value (identical)

SUB R0, R1        ; R0 = 35 - 35 = 0 => Zero Flag Z = 1
JZ equal_label    ; If Z == 1, jump directly to equal_label

; Unequal branch target
MOV R2, 0xEE      ; 0xEE signifies Not Equal error
JMP end_program

equal_label:
MOV R2, 0x01      ; 0x01 signifies Match Verified!
STORE R2, 0x10    ; Write success flag to RAM[0x10]

end_program:
HALT
`,
  },
  {
    id: 'sample-loop',
    title: '7. Countdown Accumulator Loop',
    category: 'Control Flow',
    description: 'Executes a countdown loop from 5 down to 0, accumulating sum 5 + 4 + 3 + 2 + 1 = 15 into R0.',
    expectedOutcome: 'R0=15 (0x0F), R1=0 (loop counter finished), RAM[0x20]=15. Zero=1.',
    code: `; CoreLab Advanced Sample: Countdown Loop
MOV R0, 0         ; R0 = Accumulator sum = 0
MOV R1, 5         ; R1 = Counter = 5

loop_start:
ADD R0, R1        ; R0 += R1
DEC R1            ; Decrement counter R1
JNZ loop_start    ; If R1 != 0 (Z == 0), repeat loop!

; Loop finished when R1 reaches 0
STORE R0, 0x20    ; Store accumulated sum 15 in RAM[0x20]
HALT
`,
  },
  {
    id: 'sample-overflow',
    title: '8. Two\'s Complement Overflow & Carry Demo',
    category: 'Flags',
    description: 'Demonstrates the critical distinction between unsigned Carry (C) and signed Two\'s Complement Overflow (V).',
    expectedOutcome: '120 + 20 = 140 (0x8C). Carry=0 (140 <= 255), Overflow=1 (two positive numbers yielded negative sign in signed 8-bit).',
    code: `; CoreLab Advanced Sample: Overflow (V) vs Carry (C)
; In 8-bit Two's Complement:
; Positive numbers: 0 to +127
; Negative numbers: -128 to -1 (MSB = 1)

MOV R0, 120       ; +120 (0x78)
MOV R1, 20        ; +20  (0x14)

; Adding two positive numbers that exceed +127:
ADD R0, R1        ; 120 + 20 = 140 (0x8C)
                  ; In unsigned 8-bit: 140 <= 255 (Carry = 0)
                  ; In signed 8-bit: 0x8C is -116!
                  ; Since (+120) + (+20) produced a negative sign,
                  ; signed Overflow Flag V is set to 1!

STORE R0, 0x25    ; Store result 140 at RAM[0x25]
HALT
`,
  },
];
