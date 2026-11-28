import React from 'react';

export const InstructionFormatSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 300" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <rect width="740" height="300" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          CoreLab 8-BIT MACHINE INSTRUCTION FORMAT &amp; BITFIELD ENCODING
        </text>

        {/* 1. Register-to-Register Format [8 Bits] */}
        <g transform="translate(45, 45)">
          <text x="0" y="15" fill="#38BDF8" fontSize="10" fontWeight="700">
            FORMAT A: Register-to-Register Arithmetic / Logical Instruction
          </text>

          {/* Sliced Bitfields */}
          <g transform="translate(0, 25)">
            {/* Opcode [7:4] */}
            <rect x="0" y="0" width="320" height="50" rx="4" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="160" y="22" fill="#BAE6FD" fontSize="10" fontWeight="700" textAnchor="middle">
              OPCODE [Bits 7:4]
            </text>
            <text x="160" y="38" fill="#38BDF8" fontSize="8.5" textAnchor="middle">
              4 Bits (16 Instructions: MOV, ADD, SUB, AND, OR, XOR...)
            </text>

            {/* Dest Reg [3:2] */}
            <rect x="330" y="0" width="150" height="50" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
            <text x="405" y="22" fill="#A7F3D0" fontSize="10" fontWeight="700" textAnchor="middle">
              DEST REG [3:2]
            </text>
            <text x="405" y="38" fill="#34D399" fontSize="8.5" textAnchor="middle">
              2 Bits (00=R0, 01=R1, 10=R2, 11=R3)
            </text>

            {/* Source Reg [1:0] */}
            <rect x="490" y="0" width="160" height="50" rx="4" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="570" y="22" fill="#FDE68A" fontSize="10" fontWeight="700" textAnchor="middle">
              SRC REG [1:0]
            </text>
            <text x="570" y="38" fill="#FBBF24" fontSize="8.5" textAnchor="middle">
              2 Bits (00=R0, 01=R1, 10=R2, 11=R3)
            </text>
          </g>

          {/* Example Assembly Decoding */}
          <rect x="0" y="85" width="650" height="32" rx="4" fill="#111827" stroke="#334155" />
          <text x="15" y="105" fill="#F9FAFB" fontSize="9" fontWeight="600">
            Example: <tspan fill="#34D399" fontFamily="monospace">ADD R0, R1</tspan> &rarr; Opcode <tspan fill="#38BDF8" fontFamily="monospace">0010</tspan> | Dest <tspan fill="#34D399" fontFamily="monospace">00</tspan> | Src <tspan fill="#FBBF24" fontFamily="monospace">01</tspan> = Machine Byte <tspan fill="#F59E0B" fontFamily="monospace">0x21</tspan> (0b00100001)
          </text>
        </g>

        {/* 2. Immediate / Memory Format [2 Bytes] */}
        <g transform="translate(45, 175)">
          <text x="0" y="15" fill="#A855F7" fontSize="10" fontWeight="700">
            FORMAT B: 2-Byte Immediate / Absolute Memory Reference Instruction
          </text>

          {/* Byte 1 & Byte 2 */}
          <g transform="translate(0, 25)">
            {/* Byte 1: Opcode + Reg */}
            <rect x="0" y="0" width="320" height="48" rx="4" fill="#1E293B" stroke="#A855F7" strokeWidth="1.5" />
            <text x="160" y="22" fill="#E9D5FF" fontSize="10" fontWeight="700" textAnchor="middle">
              BYTE 1: OPCODE [7:4] + REG [3:0]
            </text>
            <text x="160" y="37" fill="#C084FC" fontSize="8.5" textAnchor="middle">
              E.g. MOV R0, [immediate] / LOAD R1, [addr]
            </text>

            {/* Byte 2: Immediate Data / Memory Address */}
            <rect x="330" y="0" width="320" height="48" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="490" y="22" fill="#BAE6FD" fontSize="10" fontWeight="700" textAnchor="middle">
              BYTE 2: IMMEDIATE VALUE / RAM ADDRESS [7:0]
            </text>
            <text x="490" y="37" fill="#38BDF8" fontSize="8.5" textAnchor="middle">
              8-Bit Constant (0x00 to 0xFF) or Physical RAM Pointer
            </text>
          </g>

          <text x="325" y="90" fill="#64748B" fontSize="8" textAnchor="middle">
            Fixed instruction formats simplify Control Unit hardware decoding and minimize cycle time.
          </text>
        </g>
      </svg>
    </div>
  );
};
