import React from 'react';

export const RegisterFileSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 310" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <defs>
          <marker id="rfArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="rfArrowG" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
        </defs>

        <rect width="740" height="310" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          MULTIPORT REGISTER FILE ARCHITECTURE (DUAL-READ &amp; WRITE-BACK)
        </text>

        {/* 4 Register Cells */}
        <g transform="translate(60, 50)">
          <rect width="260" height="230" rx="8" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="130" y="22" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">
            8-BIT REGISTER BANK (R0–R3 &amp; ACC)
          </text>

          {['R0 (0x12)', 'R1 (0x18)', 'R2 (0x00)', 'R3 (0x2A)'].map((reg, idx) => (
            <g key={reg} transform={`translate(20, ${35 + idx * 45})`}>
              <rect width="220" height="35" rx="4" fill="#1E293B" stroke="#475569" />
              <text x="15" y="22" fill="#F9FAFB" fontSize="9.5" fontWeight="700">{reg}</text>
              <text x="150" y="22" fill="#94A3B8" fontSize="8" font-family="monospace">8 D Flip-Flops</text>
            </g>
          ))}
        </g>

        {/* Read Multiplexers (Right side) */}
        {/* MUX A (Read Port 1) */}
        <g transform="translate(380, 55)">
          <polygon points="0,0 80,0 60,65 20,65" fill="#1E293B" stroke="#34D399" strokeWidth="1.5" />
          <text x="40" y="28" fill="#34D399" fontSize="9" fontWeight="700" textAnchor="middle">MUX A</text>
          <text x="40" y="42" fill="#94A3B8" fontSize="7" textAnchor="middle">4-to-1</text>
          <line x1="40" y1="65" x2="40" y2="95" stroke="#34D399" strokeWidth="2" markerEnd="url(#rfArrowG)" />
          <text x="40" y="112" fill="#34D399" fontSize="8.5" fontWeight="700" textAnchor="middle">ALU Input A</text>
        </g>

        {/* MUX B (Read Port 2) */}
        <g transform="translate(540, 55)">
          <polygon points="0,0 80,0 60,65 20,65" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="40" y="28" fill="#38BDF8" fontSize="9" fontWeight="700" textAnchor="middle">MUX B</text>
          <text x="40" y="42" fill="#94A3B8" fontSize="7" textAnchor="middle">4-to-1</text>
          <line x1="40" y1="65" x2="40" y2="95" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#rfArrow)" />
          <text x="40" y="112" fill="#38BDF8" fontSize="8.5" fontWeight="700" textAnchor="middle">ALU Input B</text>
        </g>

        {/* Connections from Register Bank to MUXes */}
        <line x1="320" y1="100" x2="380" y2="70" stroke="#34D399" strokeWidth="1.5" />
        <line x1="320" y1="145" x2="540" y2="70" stroke="#38BDF8" strokeWidth="1.5" />

        {/* Write-Back Decoder Block (Bottom Right) */}
        <g transform="translate(380, 160)">
          <rect width="280" height="100" rx="6" fill="#111827" stroke="#F59E0B" strokeWidth="1.5" />
          <text x="140" y="22" fill="#FBBF24" fontSize="10" fontWeight="700" textAnchor="middle">
            SYNCHRONOUS WRITE PORT &amp; DECODER
          </text>

          <text x="20" y="48" fill="#CBD5E1" fontSize="8.5">
            • Data Input: 8-Bit Central Bus value
          </text>
          <text x="20" y="66" fill="#CBD5E1" fontSize="8.5">
            • Write Select: 2-bit Dest Reg Address (00-11)
          </text>
          <text x="20" y="84" fill="#CBD5E1" fontSize="8.5">
            • Latch Strobe: <tspan fill="#F59E0B" fontWeight="700">REG_WR</tspan> pulse from Control Unit (T4)
          </text>
        </g>
      </svg>
    </div>
  );
};
