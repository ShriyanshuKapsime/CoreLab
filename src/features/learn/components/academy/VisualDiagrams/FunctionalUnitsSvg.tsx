import React from 'react';

export const FunctionalUnitsSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg
        viewBox="0 0 740 330"
        className="w-full max-w-2xl mx-auto select-none"
        style={{ minWidth: '500px' }}
      >
        <defs>
          <linearGradient id="cpuGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="memGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#064E3B" />
            <stop offset="100%" stopColor="#022C22" />
          </linearGradient>
          <linearGradient id="ioGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3A5F" />
            <stop offset="100%" stopColor="#0B192C" />
          </linearGradient>
          <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="arrowGreen" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
          <marker id="arrowAmber" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#F59E0B" />
          </marker>
        </defs>

        {/* Outer Background Canvas */}
        <rect width="740" height="330" rx="10" fill="#090E17" stroke="none" />

        {/* Diagram Title */}
        <text x="370" y="26" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle" letterSpacing="0.5">
          VON NEUMANN FUNCTIONAL UNITS &amp; SYSTEM BUSES
        </text>

        {/* 1. CPU BLOCK */}
        <rect x="25" y="45" width="225" height="160" rx="8" fill="url(#cpuGrad)" stroke="#38BDF8" strokeWidth="1.5" />
        <rect x="35" y="55" width="205" height="22" rx="4" fill="#0F172A" />
        <text x="137" y="70" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">
          CENTRAL PROCESSING UNIT (CPU)
        </text>

        {/* Control Unit */}
        <rect x="35" y="85" width="98" height="60" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="84" y="105" fill="#F9FAFB" fontSize="10" fontWeight="700" textAnchor="middle">Control Unit</text>
        <text x="84" y="120" fill="#94A3B8" fontSize="8" textAnchor="middle">Sequencer &amp; FSM</text>
        <text x="84" y="133" fill="#64748B" fontSize="8" textAnchor="middle">Opcode Decoder</text>

        {/* ALU */}
        <rect x="142" y="85" width="98" height="60" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="1" />
        <text x="191" y="105" fill="#34D399" fontSize="10" fontWeight="700" textAnchor="middle">ALU</text>
        <text x="191" y="120" fill="#94A3B8" fontSize="8" textAnchor="middle">Arithmetic &amp; Logic</text>
        <text x="191" y="133" fill="#64748B" fontSize="8" textAnchor="middle">Flags [Z,C,N,V]</text>

        {/* Registers */}
        <rect x="35" y="152" width="205" height="42" rx="4" fill="#0F172A" stroke="#334155" strokeWidth="1" />
        <text x="137" y="169" fill="#E2E8F0" fontSize="9" fontWeight="600" textAnchor="middle">
          Registers: PC | IR | ACC | R0–R3 | MAR | MDR
        </text>
        <text x="137" y="183" fill="#64748B" fontSize="8" textAnchor="middle">
          High-Speed Internal Storage Latches
        </text>

        {/* 2. MEMORY BLOCK */}
        <rect x="275" y="45" width="190" height="160" rx="8" fill="url(#memGrad)" stroke="#34D399" strokeWidth="1.5" />
        <rect x="285" y="55" width="170" height="22" rx="4" fill="#022C22" />
        <text x="370" y="70" fill="#34D399" fontSize="10" fontWeight="700" textAnchor="middle">
          PRIMARY MEMORY
        </text>

        <rect x="290" y="88" width="160" height="48" rx="4" fill="#064E3B" stroke="#059669" strokeWidth="1" />
        <text x="370" y="108" fill="#ECFDF5" fontSize="10" fontWeight="600" textAnchor="middle">RAM (SRAM / DRAM)</text>
        <text x="370" y="123" fill="#A7F3D0" fontSize="8" textAnchor="middle">Read / Write Data Storage</text>

        <rect x="290" y="146" width="160" height="48" rx="4" fill="#022C22" stroke="#047857" strokeWidth="1" />
        <text x="370" y="166" fill="#ECFDF5" fontSize="10" fontWeight="600" textAnchor="middle">ROM (Boot / Code)</text>
        <text x="370" y="181" fill="#A7F3D0" fontSize="8" textAnchor="middle">Non-Volatile Firmware</text>

        {/* 3. INPUT / OUTPUT BLOCK */}
        <rect x="490" y="45" width="225" height="160" rx="8" fill="url(#ioGrad)" stroke="#60A5FA" strokeWidth="1.5" />
        <rect x="500" y="55" width="205" height="22" rx="4" fill="#0F172A" />
        <text x="602" y="70" fill="#93C5FD" fontSize="10" fontWeight="700" textAnchor="middle">
          INPUT / OUTPUT (I/O)
        </text>

        <rect x="505" y="88" width="195" height="48" rx="4" fill="#1E293B" stroke="#3B82F6" strokeWidth="1" />
        <text x="602" y="108" fill="#F9FAFB" fontSize="9" fontWeight="600" textAnchor="middle">Input Devices</text>
        <text x="602" y="123" fill="#94A3B8" fontSize="8" textAnchor="middle">Keyboard, Mouse, Sensors, Network</text>

        <rect x="505" y="146" width="195" height="48" rx="4" fill="#1E293B" stroke="#3B82F6" strokeWidth="1" />
        <text x="602" y="166" fill="#F9FAFB" fontSize="9" fontWeight="600" textAnchor="middle">Output Devices</text>
        <text x="602" y="181" fill="#94A3B8" fontSize="8" textAnchor="middle">Display, Audio, Storage SSD/NVMe</text>

        {/* SYSTEM BUSES SECTION (BOTTOM) - Clean Left Badges, No Collisions! */}
        {/* 1. Control Bus */}
        <g>
          <rect x="25" y="222" width="130" height="20" rx="3" fill="#78350F" stroke="#F59E0B" strokeWidth="1" />
          <text x="90" y="235" fill="#FDE68A" fontSize="8.5" fontWeight="700" textAnchor="middle">
            CONTROL BUS
          </text>
          <line x1="160" y1="232" x2="715" y2="232" stroke="#F59E0B" strokeWidth="2.5" />
        </g>

        {/* 2. Address Bus */}
        <g>
          <rect x="25" y="254" width="130" height="20" rx="3" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1" />
          <text x="90" y="267" fill="#BAE6FD" fontSize="8.5" fontWeight="700" textAnchor="middle">
            ADDRESS BUS
          </text>
          <line x1="160" y1="264" x2="715" y2="264" stroke="#38BDF8" strokeWidth="2.5" />
        </g>

        {/* 3. Data Bus */}
        <g>
          <rect x="25" y="286" width="130" height="20" rx="3" fill="#064E3B" stroke="#34D399" strokeWidth="1" />
          <text x="90" y="299" fill="#A7F3D0" fontSize="8.5" fontWeight="700" textAnchor="middle">
            DATA BUS (8-BIT)
          </text>
          <line x1="160" y1="296" x2="715" y2="296" stroke="#34D399" strokeWidth="2.5" />
        </g>

        {/* Connectors from CPU to buses */}
        <line x1="175" y1="205" x2="175" y2="232" stroke="#F59E0B" strokeWidth="1.5" markerEnd="url(#arrowAmber)" />
        <line x1="195" y1="205" x2="195" y2="264" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <line x1="215" y1="205" x2="215" y2="296" stroke="#34D399" strokeWidth="1.5" markerEnd="url(#arrowGreen)" />

        {/* Connectors from Memory to buses */}
        <line x1="340" y1="205" x2="340" y2="232" stroke="#F59E0B" strokeWidth="1.5" markerEnd="url(#arrowAmber)" />
        <line x1="370" y1="205" x2="370" y2="264" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <line x1="400" y1="205" x2="400" y2="296" stroke="#34D399" strokeWidth="1.5" markerEnd="url(#arrowGreen)" />

        {/* Connectors from I/O to buses */}
        <line x1="570" y1="205" x2="570" y2="232" stroke="#F59E0B" strokeWidth="1.5" markerEnd="url(#arrowAmber)" />
        <line x1="600" y1="205" x2="600" y2="264" stroke="#38BDF8" strokeWidth="1.5" markerEnd="url(#arrow)" />
        <line x1="630" y1="205" x2="630" y2="296" stroke="#34D399" strokeWidth="1.5" markerEnd="url(#arrowGreen)" />

        {/* Bottom Legend */}
        <text x="370" y="322" fill="#64748B" fontSize="8" textAnchor="middle">
          Control Bus (Unidirectional/Timing) • Address Bus (Unidirectional: CPU &rarr; Memory) • Data Bus (Bidirectional)
        </text>
      </svg>
    </div>
  );
};
