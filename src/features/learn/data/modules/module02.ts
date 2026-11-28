import type { CurriculumModule } from '../../types/curriculum.types';

export const MODULE_02: CurriculumModule = {
  id: 'mod-02',
  number: 2,
  title: 'Number Systems and Computer Arithmetic',
  subtitle: 'Binary Logic, Signed Representations & ALU Math',
  description: 'Master binary, hex, positional notation, two\'s complement signed arithmetic, and status flag generation (Z, C, N, V). Includes interactive converters and live ALU arithmetic simulations.',
  difficulty: 'Beginner',
  estimatedHours: '3.0 Hours',
  lessons: [
    {
      id: 'mod-02-les-01',
      moduleId: 'mod-02',
      lessonNumber: 1,
      title: 'Decimal, Binary and Hexadecimal Number Systems',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Understand positional number systems with arbitrary radix (base r).',
        'Analyze why digital electronic transistors operate natively in Base 2 (Binary).',
        'Recognize Base 16 (Hexadecimal) as a compact human shorthand for 4-bit binary nibbles.'
      ],
      theory: {
        introduction: 'At the physical level, digital computers store and manipulate electrical charges in bistable transistor circuits (either high voltage ≈ 5V or low voltage ≈ 0V). Consequently, all computing is built upon base-2 binary mathematics.',
        sections: [
          {
            title: '1. Positional Number Representation',
            content: 'In any positional number system of base r, a number is represented by a sequence of digits where the position of each digit indicates its weighting by a power of r:\nValue = ∑ (dᵢ × rⁱ).\n• Base 10 (Decimal): Digits 0–9. Weights: 10⁰=1, 10¹=10, 10²=100.\n• Base 2 (Binary): Digits 0 and 1. Weights: 2⁰=1, 2¹=2, 2²=4, 2³=8, 2⁴=16, 2⁵=32, 2⁶=64, 2⁷=128.\n• Base 16 (Hexadecimal): Digits 0–9 and letters A (10), B (11), C (12), D (13), E (14), F (15). Weights: 16⁰=1, 16¹=16, 16²=256.'
          },
          {
            title: '2. The Nibble-to-Hex Mapping',
            content: 'Because 16 = 2⁴, exactly four binary bits (a nibble) correspond to exactly one hexadecimal character. An 8-bit byte (such as in CoreLab) can always be written compactly with exactly two hex digits (e.g., binary 1010 1111 = hex 0xAF).',
            comparisonTable: {
              headers: ['Decimal', '4-Bit Binary', 'Hexadecimal'],
              rows: [
                ['0', '0000', '0'],
                ['5', '0101', '5'],
                ['9', '1001', '9'],
                ['10', '1010', 'A'],
                ['12', '1100', 'C'],
                ['15', '1111', 'F']
              ]
            }
          }
        ]
      },
      diagramType: 'number_systems',
      interactiveDemoType: 'binary_converter',
      workedExamples: [
          {
            title: 'Binary to Decimal Conversion',
            problem: 'Calculate the decimal value of the 8-bit unsigned binary number 1011 0110₂.',
          steps: [
            'Bit positions and weights: (1×128) + (0×64) + (1×32) + (1×16) + (0×8) + (1×4) + (1×2) + (0×1)',
            'Sum: 128 + 32 + 16 + 4 + 2 = 182₁₀.',
            'Grouping into 4-bit nibbles: 1011₂ = B₁₆, 0110₂ = 6₁₆.'
          ],
          solution: '1011 0110₂ = 182₁₀ = 0xB6₁₆.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Binary (Base 2) maps directly to physical two-state electronic switches (on/off).',
          'Hexadecimal (Base 16) provides a concise 4-bit to 1-digit representation.',
          'An 8-bit byte ranges from 0 to 255 (0x00 to 0xFF) unsigned.'
        ],
        terminology: [
          { term: 'Bit', definition: 'A binary digit, the fundamental unit of information in digital systems (0 or 1).' },
          { term: 'Byte', definition: 'A group of 8 contiguous binary bits.' },
          { term: 'Nibble', definition: 'A group of 4 contiguous binary bits (one hexadecimal digit).' }
        ]
      },
      quiz: [
        {
          question: 'What is the hexadecimal representation of the 8-bit binary number 1101 0101₂?',
          options: ['0xD5', '0xC5', '0xE5', '0xD6'],
          correctAnswerIndex: 0,
          explanation: '1101₂ = 13₁₀ = D₁₆; 0101₂ = 5₁₀ = 5₁₆. Combined: 0xD5.'
        }
      ]
    },
    {
      id: 'mod-02-les-02',
      moduleId: 'mod-02',
      lessonNumber: 2,
      title: 'Number System Conversions',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Master the repeated division-by-radix algorithm for decimal-to-binary and decimal-to-hex conversions.',
        'Convert fluently between Binary and Hexadecimal using 4-bit grouping.',
        'Avoid common errors with place values and fractional representation.'
      ],
      theory: {
        introduction: 'Translating seamlessly between decimal, binary, and hexadecimal is an indispensable skill for low-level systems engineers, assembly programmers, and digital circuit designers.',
        sections: [
          {
            title: '1. Decimal to Binary: Successive Division by 2',
            content: 'To convert an integer from decimal to binary, repeatedly divide the quotient by 2, recording each remainder. The remainders read in reverse order (from bottom to top) yield the binary number from Most Significant Bit (MSB) to Least Significant Bit (LSB).'
          },
          {
            title: '2. Direct Binary to Hex Conversion',
            content: 'Group the binary bits into blocks of 4 starting from the radix point (moving right-to-left for integers, padding leading zeros if necessary). Replace each 4-bit group with its single hex equivalent character.'
          }
        ]
      },
      diagramType: 'number_systems',
      workedExamples: [
        {
          title: 'Decimal to Binary and Hex Conversion',
          problem: 'Convert the decimal integer 218₁₀ into binary and hexadecimal.',
          steps: [
            '218 ÷ 2 = 109 with remainder 0 (LSB)',
            '109 ÷ 2 = 54 with remainder 1',
            '54 ÷ 2 = 27 with remainder 0',
            '27 ÷ 2 = 13 with remainder 1',
            '13 ÷ 2 = 6 with remainder 1',
            '6 ÷ 2 = 3 with remainder 0',
            '3 ÷ 2 = 1 with remainder 1',
            '1 ÷ 2 = 0 with remainder 1 (MSB)',
            'Reading bottom-to-top: 1101 1010₂.',
            'Grouping into nibbles: 1101₂ = D, 1010₂ = A.'
          ],
          solution: '218₁₀ = 1101 1010₂ = 0xDA.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Division by 2 yields binary bits from least significant to most significant.',
          'Binary-to-hex conversion requires no arithmetic, only direct 4-bit lookup.',
          'Leading zeros do not change numeric magnitude.'
        ],
        terminology: [
          { term: 'Least Significant Bit (LSB)', definition: 'The rightmost bit in an integer with weight 2⁰ = 1.' },
          { term: 'Most Significant Bit (MSB)', definition: 'The leftmost bit in a binary word carrying the greatest mathematical weight.' }
        ]
      },
      quiz: [
        {
          question: 'What is the binary equivalent of decimal 45?',
          options: ['0010 1101', '0010 1111', '0011 0101', '0001 1101'],
          correctAnswerIndex: 0,
          explanation: '45 = 32 + 8 + 4 + 1 = 0010 1101₂.'
        }
      ]
    },
    {
      id: 'mod-02-les-03',
      moduleId: 'mod-02',
      lessonNumber: 3,
      title: 'Binary Arithmetic',
      estimatedTime: '20 mins',
      difficulty: 'Beginner',
      objectives: [
        'Understand single-bit binary addition rules and carry propagation.',
        'Construct multi-bit ripple-carry adders from Half Adders and Full Adders.',
        'Analyze binary multiplication and division through repeated addition and bit shifting.'
      ],
      theory: {
        introduction: 'Binary arithmetic is simpler than decimal arithmetic because there are only two digits (0 and 1). All complex mathematical evaluations in a modern supercomputer reduce to these fundamental bit operations.',
        sections: [
          {
            title: '1. The Four Fundamental Addition Rules',
            content: '• 0 + 0 = 0 (Carry = 0)\n• 0 + 1 = 1 (Carry = 0)\n• 1 + 0 = 1 (Carry = 0)\n• 1 + 1 = 0 with Carry = 1 (Binary 10₂ = Decimal 2)\n• 1 + 1 + 1 (with incoming carry) = 1 with Carry = 1 (Binary 11₂ = Decimal 3)'
          },
          {
            title: '2. Full Adder Digital Logic Circuit',
            content: 'A 1-bit Full Adder takes three binary inputs: A, B, and Carry-In (Cin). It computes two outputs:\n• Sum = A ⊕ B ⊕ Cin (XOR sum)\n• Cout = (A · B) + (Cin · (A ⊕ B))\nCascading 8 Full Adders creates the 8-bit ripple carry adder used in the CoreLab ALU.'
          }
        ]
      },
      diagramType: 'full_adder',
      workedExamples: [
        {
          title: '8-Bit Unsigned Addition with Carry',
          problem: 'Add 0011 1100₂ (60) and 0100 1010₂ (74).',
          steps: [
            'Align columns and add with carry propagation:',
            '  0011 1100 (60)',
            '+ 0100 1010 (74)',
            '------------',
            '= 1000 0110 (128 + 4 + 2 = 134)'
          ],
          solution: 'Sum = 1000 0110₂ = 134₁₀. No carry-out beyond bit 7, so Carry flag = 0.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Binary addition uses simple truth tables implemented via XOR and AND gates.',
          'Full Adders accept a carry from the preceding stage, allowing arbitrary multi-bit word addition.',
          'The ALU ripple adder chains 8 Full Adders to execute addition in 1 clock cycle.'
        ],
        terminology: [
          { term: 'Half Adder', definition: 'Combinational circuit that adds two 1-bit operands, producing Sum and Carry outputs.' },
          { term: 'Full Adder', definition: 'Circuit that adds two operands plus an incoming Carry-In bit from the lower order position.' }
        ]
      },
      quiz: [
        {
          question: 'What is the sum and carry of 1₂ + 1₂ + 1₂ (including an incoming carry)?',
          options: [
            'Sum = 1, Carry = 1',
            'Sum = 0, Carry = 1',
            'Sum = 1, Carry = 0',
            'Sum = 0, Carry = 0'
          ],
          correctAnswerIndex: 0,
          explanation: '1 + 1 + 1 = 3 in decimal, which is binary 11₂ (Sum = 1, Carry = 1).'
        }
      ]
    },
    {
      id: 'mod-02-les-04',
      moduleId: 'mod-02',
      lessonNumber: 4,
      title: 'Signed and Unsigned Number Representation',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Differentiate between unsigned integers and signed integers in fixed bit-width registers.',
        'Analyze Sign-Magnitude representation and understand why computers do not use it for math.',
        'Determine integer ranges for n-bit binary words.'
      ],
      theory: {
        introduction: 'Hardware registers store only binary voltages (0 and 1); there are no physical plus (+) or minus (-) signs in silicon. Therefore, software and hardware must agree on encoding rules to represent negative integers.',
        sections: [
          {
            title: '1. Unsigned Range vs Signed Range',
            content: 'In an n-bit register:\n• Unsigned integers span from 0 to 2ⁿ - 1. For 8-bit registers (CoreLab), range is [0 to 255].\n• Signed integers divide the code space into positive and negative halves. In two\'s complement, range is [-2ⁿ⁻¹ to +2ⁿ⁻¹ - 1]. For 8-bit registers, range is [-128 to +127].'
          },
          {
            title: '2. Why Sign-Magnitude Failed',
            content: 'In Sign-Magnitude, bit 7 is designated as the sign (0 = +, 1 = -) while the remaining 7 bits hold the absolute value. This scheme has two fatal hardware flaws:\n1. Dual zeros: +0 (0000 0000) and -0 (1000 0000), wasting code space and complicating comparisons.\n2. Subtraction requires completely separate hardware subtractors from addition circuits.'
          }
        ]
      },
      diagramType: 'number_systems',
      workedExamples: [
        {
          title: 'Range Evaluation for Word Sizes',
          problem: 'Compare the unsigned and signed integer ranges for 8-bit, 16-bit, and 32-bit registers.',
          steps: [
            '8-Bit: Unsigned [0 to 255]. Signed [-128 to +127].',
            '16-Bit: Unsigned [0 to 65,535]. Signed [-32,768 to +32,767].',
            '32-Bit: Unsigned [0 to 4,294,967,295]. Signed [-2,147,483,648 to +2,147,483,647].'
          ],
          solution: 'The total number of unique values is always 2ⁿ; signed encoding simply shifts half the values below zero.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Bit patterns are ambiguous without knowing whether the program interprets them as signed or unsigned.',
          'Sign-Magnitude was abandoned due to double zeros and complex arithmetic logic.',
          'Two\'s complement is the universal standard for all modern digital computers.'
        ],
        terminology: [
          { term: 'Sign Bit', definition: 'The Most Significant Bit (MSB, bit 7 in an 8-bit byte), where 0 indicates positive/zero and 1 indicates negative in two\'s complement.' },
          { term: 'Sign-Magnitude', definition: 'Encoding where the MSB represents sign and remaining bits represent magnitude.' }
        ]
      },
      quiz: [
        {
          question: 'What is the valid range of signed integers representable in an 8-bit register using Two\'s Complement?',
          options: [
            '-128 to +127',
            '-127 to +127',
            '0 to 255',
            '-256 to +255'
          ],
          correctAnswerIndex: 0,
          explanation: 'In 8-bit two\'s complement, -2⁷ = -128 up to 2⁷ - 1 = +127.'
        }
      ]
    },
    {
      id: 'mod-02-les-05',
      moduleId: 'mod-02',
      lessonNumber: 5,
      title: '1\'s Complement and 2\'s Complement',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Compute the 1\'s complement (bitwise NOT) of any binary number.',
        'Master the two\'s complement formulation: Negate(X) = ~X + 1.',
        'Understand the mathematical Elegance of Two\'s Complement: subtraction is identical to addition.'
      ],
      theory: {
        introduction: 'The mathematical genius of Two\'s Complement is that it allows subtraction (A - B) to be executed by the exact same physical adder circuit by calculating A + (-B). This halved the silicon area needed for arithmetic processors in the 1950s.',
        sections: [
          {
            title: '1. One\'s Complement (Bitwise Inversion)',
            content: 'The 1\'s complement is obtained simply by inverting every bit (changing 0 to 1 and 1 to 0). In boolean logic, this is the bitwise NOT operation. Like sign-magnitude, 1\'s complement still suffered from two representations of zero (0000 0000 and 1111 1111).'
          },
          {
            title: '2. Two\'s Complement Rule',
            content: 'To find the negative of a binary number X in Two\'s Complement:\n- Step 1: Invert all bits (~X).\n- Step 2: Add 1 to the result (~X + 1).\nExample for decimal +5 (0000 0101):\n~5 = 1111 1010\n+ 1 = 1111 1011 (This bit pattern represents -5 in Two\'s Complement!)'
          }
        ]
      },
      diagramType: 'number_systems',
      interactiveDemoType: 'binary_converter',
      workedExamples: [
          {
            title: 'Two\'s Complement Representation',
            problem: 'Find the 8-bit Two\'s Complement representation of decimal -42.',
          steps: [
            'Represent +42 in 8-bit binary: 42 = 32 + 8 + 2 = 0010 1010₂.',
            'Step 1 (Invert bits): 1101 0101₂.',
            'Step 2 (Add 1): 1101 0101 + 1 = 1101 0110₂.',
            'Verification by weights: -128 + 64 + 16 + 4 + 2 = -128 + 86 = -42.'
          ],
          solution: '-42 in 8-bit Two\'s Complement is 1101 0110₂ (0xD6).'
        }
      ],
      summary: {
        keyTakeaways: [
          'Two\'s complement = bitwise NOT + 1.',
          'Eliminates negative zero: 0 is uniquely represented by 0000 0000.',
          'Addition and subtraction use the exact same digital adder hardware.'
        ],
        terminology: [
          { term: 'Two\'s Complement', definition: 'The standard binary signed number format where negative X is represented by ~X + 1.' },
          { term: 'One\'s Complement', definition: 'Bitwise inversion of all bits in a binary number.' }
        ]
      },
      quiz: [
        {
          question: 'What is the 8-bit Two\'s Complement representation of decimal -1?',
          options: ['1111 1111', '1000 0001', '1000 0000', '1111 1110'],
          correctAnswerIndex: 0,
          explanation: '+1 is 0000 0001. Invert: 1111 1110. Add 1: 1111 1111 (0xFF). All ones represents -1.'
        }
      ]
    },
    {
      id: 'mod-02-les-06',
      moduleId: 'mod-02',
      lessonNumber: 6,
      title: 'Binary Addition and Subtraction',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Execute binary subtraction using the adder and two\'s complement: A - B = A + (~B + 1).',
        'Analyze how the ALU mode and carry-in lines convert addition to subtraction in hardware.',
        'Trace the role of the Carry flag during subtraction as a borrow indicator.'
      ],
      theory: {
        introduction: 'In the CoreLab processor, there is no separate subtractor circuit. When software executes `SUB R0, R1`, the Control Unit inverts the input of R1 using XOR gates and forces Carry-In (Cin) to 1, turning the adder into a subtractor seamlessly.',
        sections: [
          {
            title: '1. The Hardware Subtraction Mechanism',
            content: 'Recall that A - B = A + (-B). In Two\'s Complement, -B is (~B + 1). Therefore:\nA - B = A + ~B + 1.\nThe ALU passes operand B through a bank of XOR gates with control line M=1 to invert all bits (~B), and asserts Carry-In (Cin=1) at the LSB adder slice! Thus, addition and subtraction execute in the exact same propagation delay.'
          }
        ]
      },
      diagramType: 'full_adder',
      interactiveDemoType: 'alu_arithmetic',
      workedExamples: [
          {
            title: 'Binary Subtraction Using Two\'s Complement',
            problem: 'Subtract decimal 18 from decimal 42 using 8-bit binary arithmetic (42 - 18).',
          steps: [
            'Operand A (42) = 0010 1010₂.',
            'Operand B (18) = 0001 0010₂.',
            'Compute Two\'s Complement of B (-18): ~B = 1110 1101₂. Add 1 = 1110 1110₂.',
            'Add A + (-B):',
            '   0010 1010 (42)',
            ' + 1110 1110 (-18)',
            ' ------------',
            ' 1 0001 1000 (Carry-out = 1, discarded for 8-bit result)',
            'Result = 0001 1000₂ = 16 + 8 = 24₁₀.'
          ],
          solution: '42 - 18 = 24. Carry out of bit 7 = 1 indicates that no borrow was required.'
        }
      ],
      summary: {
        keyTakeaways: [
          'A - B is evaluated in hardware as A + ~B + 1.',
          'XOR gates act as controllable inverters for operand B.',
          'No dedicated subtractor circuit is needed, saving valuable silicon area.'
        ],
        terminology: [
          { term: 'Controlled Inverter', definition: 'XOR gate array that inverts data bits when control line is HIGH and passes them unaltered when LOW.' },
          { term: 'Borrow', definition: 'In subtraction, an inverted carry-out indicating that operand A was smaller than operand B.' }
        ]
      },
      quiz: [
        {
          question: 'How does an ALU execute A - B using only an adder circuit?',
          options: [
            'Calculates A + (~B) + 1 by inverting B and setting Carry-In to 1',
            'Divides A by B repeatedly until zero',
            'Shifts A to the right by B positions',
            'Calls an operating system trap routine'
          ],
          correctAnswerIndex: 0,
          explanation: 'A - B is mathematically identical to A + (~B + 1), which uses the adder with inverted B and Cin=1.'
        }
      ]
    },
    {
      id: 'mod-02-les-07',
      moduleId: 'mod-02',
      lessonNumber: 7,
      title: 'Overflow, Carry, Zero and Negative Flags',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Master the vital exam distinction between Carry (unsigned overflow) and Overflow (signed overflow).',
        'Analyze the hardware logic conditions that trigger Z, C, N, and V flags.',
        'Predict flag states for edge cases (e.g. 127 + 1 = -128, 255 + 1 = 0).'
      ],
      theory: {
        introduction: 'Status flags are single-bit condition flip-flops in the CPU Status Register. They capture mathematical side-effects of the most recent ALU computation to enable software branching.',
        sections: [
          {
            title: '1. The Four Classical Condition Flags',
            content: '• Zero Flag (Z): Sets to 1 if and only if the 8-bit ALU result is exactly 0x00. Detected by an 8-input NOR gate.\n• Carry Flag (C): Captures carry-out from bit 7 during unsigned addition (> 255) or borrow in subtraction.\n• Negative Flag (N): Directly mirrors bit 7 (MSB) of the result. In Two\'s Complement, N=1 means negative.\n• Overflow Flag (V): Detects SIGNED Two\'s Complement overflow (result exceeded [-128..+127]).'
          },
          {
            title: '2. Carry vs Overflow: The Crucial Distinction',
            content: '• CARRY is for UNSIGNED math: Did the calculation exceed the unsigned capacity of the register [0..255]?\n• OVERFLOW is for SIGNED math: Did adding two positive numbers produce a negative sign (or vice versa)?\nFormula for Signed Overflow: V = (A₇ · B₇ · ~R₇) + (~A₇ · ~B₇ · R₇). Overflow occurs if the carry INTO the sign bit differs from the carry OUT of the sign bit: V = C_in₇ ⊕ C_out₇.'
          }
        ]
      },
      diagramType: 'full_adder',
      workedExamples: [
        {
          title: 'Signed vs Unsigned Overflow Analysis',
          problem: 'In an 8-bit register, calculate 120 + 20. Determine the result and the state of C, V, N, and Z flags.',
          steps: [
            'Decimal 120 = 0111 1000₂.',
            'Decimal 20  = 0001 0100₂.',
            'Binary sum: 0111 1000 + 0001 0100 = 1000 1100₂ (140 in unsigned, -116 in signed).',
            'Unsigned check: 140 fits in [0..255], no carry out of bit 7 → C = 0.',
            'Signed check: (+120) + (+20) should equal +140, but +140 exceeds signed limit +127! Result has bit 7 = 1 (looks like -116). Two positive inputs produced a negative output! → Overflow occurred: V = 1.',
            'Negative flag: Bit 7 is 1 → N = 1.',
            'Zero flag: Result is not 0 → Z = 0.'
          ],
          solution: 'Result = 1000 1100₂ (0x8C). Flags: Z = 0, C = 0, N = 1, V = 1.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Carry flag (C) detects UNSIGNED overflow; Overflow flag (V) detects SIGNED overflow.',
          'Signed overflow occurs if and only if two numbers of the same sign produce a result with the opposite sign.',
          'CoreLab Experiment 5 (Overflow & Flags) demonstrates this in live simulation.'
        ],
        terminology: [
          { term: 'Unsigned Overflow (Carry)', definition: 'Occurs when unsigned addition exceeds 255 or subtraction borrows.' },
          { term: 'Signed Overflow (V)', definition: 'Occurs when two\'s complement addition/subtraction produces a result outside [-128..+127].' }
        ]
      },
      quiz: [
        {
          question: 'If you add two positive signed numbers in an 8-bit register and the result has bit 7 = 1 (negative), which flag is set?',
          options: [
            'Overflow Flag (V = 1)',
            'Carry Flag (C = 1)',
            'Zero Flag (Z = 1)',
            'Parity Flag (P = 1)'
          ],
          correctAnswerIndex: 0,
          explanation: 'Adding two positive numbers cannot mathematically yield a negative result; this signifies a signed two\'s complement overflow, setting V=1.'
        }
      ]
    },
    {
      id: 'mod-02-les-08',
      moduleId: 'mod-02',
      lessonNumber: 8,
      title: 'Arithmetic Logic Unit Operations',
      estimatedTime: '25 mins',
      difficulty: 'Intermediate',
      objectives: [
        'Explore the full functional repertoire of the CoreLab ALU.',
        'Analyze bitwise logic operations: AND (masking), OR (setting bits), XOR (toggling bits), NOT (inverting).',
        'Trace increment (INC) and decrement (DEC) micro-operations.'
      ],
      theory: {
        introduction: 'The ALU is capable of both mathematical calculations and bit manipulation. In systems programming, bitwise operations are used constantly for hardware device drivers, masking status bits, and cryptography.',
        sections: [
          {
            title: '1. Bitwise Logic Gates',
            content: '• AND: Masking. Clears selected bits to 0 while preserving others. (X AND 0 = 0, X AND 1 = X).\n• OR: Bit setting. Sets selected bits to 1 without altering others. (X OR 1 = 1, X OR 0 = X).\n• XOR: Bit toggling and comparison. Toggles bits (X XOR 1 = ~X) and tests for equality (X XOR X = 0).\n• NOT: Inversion. Flips every bit.'
          },
          {
            title: '2. CoreLab ALU Instruction Set',
            content: 'CoreLab provides 8 distinct ALU operations:\n`ADD`, `SUB`, `INC`, `DEC`, `AND`, `OR`, `XOR`, `NOT`.\nAll operations update the Z, C, N, V condition flags.'
          }
        ]
      },
      diagramType: 'logic_gates',
      interactiveDemoType: 'alu_arithmetic',
      workedExamples: [
        {
          title: 'Bit Masking with AND',
          problem: 'Isolate the lower 4 bits (nibble) of register R0 holding 0xB7 (1011 0111) while clearing the upper 4 bits.',
          steps: [
            'Create a mask with 1s in the lower nibble and 0s in the upper nibble: 0x0F (0000 1111).',
            'Execute `AND R0, 0x0F`:',
            '  1011 0111 (R0 = 0xB7)',
            '& 0000 1111 (Mask = 0x0F)',
            '-----------',
            '= 0000 0111 (Result = 0x07)'
          ],
          solution: 'Upper nibble cleared to 0, lower nibble 0x07 isolated.'
        }
      ],
      summary: {
        keyTakeaways: [
          'Bitwise logic operates column-by-column across all 8 bits in parallel without carries.',
          'AND is used for masking, OR for setting bits, XOR for toggling/clearing.',
          'All ALU operations update condition flags.'
        ],
        terminology: [
          { term: 'Masking', definition: 'The process of clearing unwanted bits to zero using the bitwise AND operation.' },
          { term: 'Bitwise Operation', definition: 'An operation performed simultaneously on corresponding individual bits of two binary words.' }
        ]
      },
      quiz: [
        {
          question: 'What is the fastest way to clear a register to 0x00 while also setting the Zero flag?',
          options: [
            'XOR the register with itself (XOR R0, R0)',
            'Add 256 to the register',
            'Shift the register left 16 times',
            'Disconnect the power supply'
          ],
          correctAnswerIndex: 0,
          explanation: 'Any binary word XORed with itself produces exactly 0x00 across all bits, setting Z=1. This is a classic compiler optimization!'
        }
      ]
    }
  ]
};
