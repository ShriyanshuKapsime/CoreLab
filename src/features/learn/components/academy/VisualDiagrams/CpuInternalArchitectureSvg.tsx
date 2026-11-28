import React from 'react';

export const CpuInternalArchitectureSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-2">
      <svg
        viewBox="0 0 740 330"
        className="w-full max-w-2xl mx-auto drop-shadow-sm select-none"
        style={{ minWidth: '480px' }}
      >
        <defs>
          <linearGradient id="cuBox" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="aluBox" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#111827" />
            <stop offset="100%" stopColor="#0B0F19" />
          </linearGradient>
          <marker id="arrowB" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="arrowG" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#10B981" />
          </marker>
        </defs>

        <rect width="740" height="330" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="26" fill="#F9FAFB" fontSize="13" fontWeight="700" textAnchor="middle">
          INTERNAL CPU ARCHITECTURE &amp; DATA INTERCONNECT
        </text>

        {/* Central Data Bus (Horizontal Bar) */}
        <rect x="60" y="145" width="620" height="24" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="2" />
        <text x="370" y="161" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle" letterSpacing="1">
          8-BIT CENTRAL INTERNAL DATA BUS [D7:D0]
        </text>

        {/* TOP ROW: PC, IR, CONTROL UNIT */}
        {/* PC */}
        <rect x="60" y="45" width="110" height="65" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="115" y="68" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle">PC (0x00)</text>
        <text x="115" y="84" fill="#94A3B8" fontSize="9" textAnchor="middle">Program Counter</text>
        <text x="115" y="98" fill="#64748B" fontSize="8" textAnchor="middle">Auto-Increment +1</text>
        <line x1="115" y1="110" x2="115" y2="145" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        {/* IR */}
        <rect x="200" y="45" width="110" height="65" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="255" y="68" fill="#E2E8F0" fontSize="11" fontWeight="700" textAnchor="middle">IR (Opcode)</text>
        <text x="255" y="84" fill="#94A3B8" fontSize="9" textAnchor="middle">Instruction Reg</text>
        <text x="255" y="98" fill="#64748B" fontSize="8" textAnchor="middle">Latches Opcode</text>
        <line x1="255" y1="145" x2="255" y2="110" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        {/* Control Unit */}
        <rect x="340" y="42" width="220" height="72" rx="8" fill="url(#cuBox)" stroke="#A855F7" strokeWidth="1.5" />
        <text x="450" y="64" fill="#C084FC" fontSize="11" fontWeight="700" textAnchor="middle">CONTROL UNIT (CU)</text>
        <text x="450" y="80" fill="#CBD5E1" fontSize="9" textAnchor="middle">Opcode Decoder &amp; T-State Sequencer</text>
        <text x="450" y="96" fill="#94A3B8" fontSize="8" textAnchor="middle">Asserts REG_WR, BUS_OE, ALU_SEL, MEM_RD/WR</text>
        <line x1="310" y1="78" x2="340" y2="78" stroke="#A855F7" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        {/* Timing Clock */}
        <rect x="585" y="45" width="95" height="65" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="632" y="68" fill="#F59E0B" fontSize="10" fontWeight="700" textAnchor="middle">CLOCK GEN</text>
        <text x="632" y="84" fill="#94A3B8" fontSize="9" textAnchor="middle">1 MHz Quartz</text>
        <text x="632" y="98" fill="#64748B" fontSize="8" textAnchor="middle">T0, T1, T2, T3, T4</text>
        <line x1="585" y1="78" x2="560" y2="78" stroke="#F59E0B" strokeWidth="1.5" />

        {/* BOTTOM ROW: REGISTERS, ALU, MAR/MDR */}
        {/* Register File (R0-R3, ACC) */}
        <rect x="60" y="200" width="150" height="110" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="135" y="222" fill="#F9FAFB" fontSize="10" fontWeight="700" textAnchor="middle">REGISTER FILE</text>
        <rect x="75" y="232" width="55" height="32" rx="4" fill="#0F172A" stroke="#334155" />
        <text x="102" y="252" fill="#E2E8F0" fontSize="9" textAnchor="middle">ACC: 8b</text>
        <rect x="140" y="232" width="55" height="32" rx="4" fill="#0F172A" stroke="#334155" />
        <text x="167" y="252" fill="#E2E8F0" fontSize="9" textAnchor="middle">R0: 8b</text>
        <rect x="75" y="268" width="55" height="32" rx="4" fill="#0F172A" stroke="#334155" />
        <text x="102" y="288" fill="#E2E8F0" fontSize="9" textAnchor="middle">R1: 8b</text>
        <rect x="140" y="268" width="55" height="32" rx="4" fill="#0F172A" stroke="#334155" />
        <text x="167" y="288" fill="#E2E8F0" fontSize="9" textAnchor="middle">R2: 8b</text>
        <line x1="135" y1="169" x2="135" y2="200" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        {/* ALU Trapezoid Block */}
        <polygon points="260,200 420,200 370,265 310,265" fill="url(#aluBox)" stroke="#10B981" strokeWidth="1.5" />
        <text x="340" y="225" fill="#34D399" fontSize="12" fontWeight="700" textAnchor="middle">ALU</text>
        <text x="340" y="240" fill="#94A3B8" fontSize="8" textAnchor="middle">ADD | SUB | AND | OR | XOR</text>
        <line x1="300" y1="169" x2="300" y2="200" stroke="#10B981" strokeWidth="1.5" markerEnd="url(#arrowG)" />
        <line x1="380" y1="169" x2="380" y2="200" stroke="#10B981" strokeWidth="1.5" markerEnd="url(#arrowG)" />
        <line x1="340" y1="265" x2="340" y2="280" stroke="#10B981" strokeWidth="1.5" />

        {/* Status Flags */}
        <rect x="290" y="280" width="100" height="30" rx="4" fill="#064E3B" stroke="#059669" strokeWidth="1" />
        <text x="340" y="300" fill="#ECFDF5" fontSize="10" fontWeight="700" textAnchor="middle">FLAGS: [Z C N V]</text>

        {/* MAR & MDR */}
        <rect x="460" y="200" width="220" height="110" rx="6" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="570" y="222" fill="#F9FAFB" fontSize="10" fontWeight="700" textAnchor="middle">MEMORY BUS INTERFACE</text>

        <rect x="475" y="235" width="90" height="32" rx="4" fill="#0F172A" stroke="#F59E0B" />
        <text x="520" y="255" fill="#FCD34D" fontSize="9" fontWeight="600" textAnchor="middle">MAR (Address)</text>
        <line x1="520" y1="169" x2="520" y2="235" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        <rect x="580" y="235" width="90" height="32" rx="4" fill="#0F172A" stroke="#10B981" />
        <text x="625" y="255" fill="#6EE7B7" fontSize="9" fontWeight="600" textAnchor="middle">MDR (Data Buffer)</text>
        <line x1="625" y1="169" x2="625" y2="235" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrowB)" />

        <text x="570" y="295" fill="#94A3B8" fontSize="8" textAnchor="middle">
          Direct link to 256-Byte Data RAM (0x00–0xFF)
        </text>
      </svg>
    </div>
  );
};
