import React from 'react';

export const SingleBusDatapathSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-2">
      <svg
        viewBox="0 0 740 330"
        className="w-full max-w-2xl mx-auto drop-shadow-sm select-none"
        style={{ minWidth: '480px' }}
      >
        <defs>
          <marker id="dpArrowB" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="dpArrowG" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
          </marker>
        </defs>

        <rect width="740" height="330" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="26" fill="#F9FAFB" fontSize="13" fontWeight="700" textAnchor="middle">
          SINGLE INTERNAL BUS DATAPATH &amp; REGISTER TRANSFERS
        </text>

        {/* Central Data Bus Vertical Trunk */}
        <rect x="355" y="45" width="30" height="260" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
        <text
          x="370"
          y="180"
          fill="#38BDF8"
          fontSize="10"
          fontWeight="700"
          textAnchor="middle"
          transform="rotate(-90, 370, 180)"
          letterSpacing="1.5"
        >
          8-BIT CENTRAL DATA BUS
        </text>

        {/* LEFT SIDE: PC, IR, REGISTERS */}
        {/* PC Box */}
        <rect x="60" y="45" width="180" height="42" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="130" y="65" fill="#38BDF8" fontSize="10" fontWeight="700">PC (Program Counter)</text>
        <text x="130" y="78" fill="#94A3B8" fontSize="8">Asserts PC_OE, PC_INC</text>
        <line x1="240" y1="66" x2="355" y2="66" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* IR Box */}
        <rect x="60" y="100" width="180" height="42" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="130" y="120" fill="#E2E8F0" fontSize="10" fontWeight="700">IR (Instruction Register)</text>
        <text x="130" y="133" fill="#94A3B8" fontSize="8">Latches Opcode via IR_WR</text>
        <line x1="355" y1="121" x2="240" y2="121" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* Register R0 */}
        <rect x="60" y="155" width="180" height="42" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="130" y="175" fill="#E2E8F0" fontSize="10" fontWeight="700">General Register R0</text>
        <text x="130" y="188" fill="#94A3B8" fontSize="8">Controlled by R0_WR &amp; R0_OE</text>
        <line x1="240" y1="176" x2="355" y2="176" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* Register R1 */}
        <rect x="60" y="210" width="180" height="42" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="130" y="230" fill="#E2E8F0" fontSize="10" fontWeight="700">General Register R1</text>
        <text x="130" y="243" fill="#94A3B8" fontSize="8">Controlled by R1_WR &amp; R1_OE</text>
        <line x1="240" y1="231" x2="355" y2="231" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* Accumulator (ACC) */}
        <rect x="60" y="265" width="180" height="42" rx="4" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
        <text x="130" y="285" fill="#34D399" fontSize="10" fontWeight="700">ACC (Accumulator)</text>
        <text x="130" y="298" fill="#94A3B8" fontSize="8">ACC_WR / ACC_OE to Bus</text>
        <line x1="240" y1="286" x2="355" y2="286" stroke="#10B981" strokeWidth="1.5" markerEnd="url(#dpArrowG)" />

        {/* RIGHT SIDE: ALU, MAR, MDR, RAM */}
        {/* ALU Temporary Register Y */}
        <rect x="500" y="45" width="180" height="42" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="590" y="65" fill="#E2E8F0" fontSize="10" fontWeight="700" textAnchor="middle">Buffer Reg Y (Operand B)</text>
        <text x="590" y="78" fill="#94A3B8" fontSize="8" textAnchor="middle">Latches Bus Data for ALU</text>
        <line x1="385" y1="66" x2="500" y2="66" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* ALU Block */}
        <polygon points="500,100 680,100 640,150 540,150" fill="#111827" stroke="#10B981" strokeWidth="1.5" />
        <text x="590" y="125" fill="#34D399" fontSize="11" fontWeight="700" textAnchor="middle">ALU (Math Core)</text>
        <line x1="590" y1="87" x2="590" y2="100" stroke="#10B981" strokeWidth="1.5" markerEnd="url(#dpArrowG)" />

        {/* ALU Output Register Z */}
        <rect x="500" y="160" width="180" height="38" rx="4" fill="#1E293B" stroke="#10B981" strokeWidth="1" />
        <text x="590" y="178" fill="#34D399" fontSize="10" fontWeight="700" textAnchor="middle">Reg Z (ALU Result Latch)</text>
        <text x="590" y="190" fill="#94A3B8" fontSize="8" textAnchor="middle">Places result onto Bus via Z_OE</text>
        <line x1="590" y1="150" x2="590" y2="160" stroke="#10B981" strokeWidth="1.5" />
        <line x1="500" y1="179" x2="385" y2="179" stroke="#10B981" strokeWidth="1.5" markerEnd="url(#dpArrowG)" />

        {/* MAR Box */}
        <rect x="500" y="210" width="180" height="42" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" />
        <text x="590" y="230" fill="#FCD34D" fontSize="10" fontWeight="700" textAnchor="middle">MAR (Address Buffer)</text>
        <text x="590" y="243" fill="#94A3B8" fontSize="8" textAnchor="middle">Latches Bus Address &rarr; Drives SRAM Pins</text>
        <line x1="385" y1="231" x2="500" y2="231" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />

        {/* MDR Box */}
        <rect x="500" y="265" width="180" height="42" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="1" />
        <text x="590" y="285" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">MDR (Data Buffer)</text>
        <text x="590" y="298" fill="#94A3B8" fontSize="8" textAnchor="middle">Bidirectional Read/Write to RAM</text>
        <line x1="385" y1="286" x2="500" y2="286" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#dpArrowB)" />
      </svg>
    </div>
  );
};
