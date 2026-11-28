import React from 'react';

export const NumberSystemsSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 280" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <rect width="740" height="280" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          8-BIT POSITIONAL WEIGHTS &amp; SIGNED TWO'S COMPLEMENT
        </text>

        {/* 8 Bits Grid */}
        {[
          { bit: 7, weight: 128, signed: -128, val: '1', isMsb: true },
          { bit: 6, weight: 64, signed: 64, val: '1' },
          { bit: 5, weight: 32, signed: 32, val: '0' },
          { bit: 4, weight: 16, signed: 16, val: '1' },
          { bit: 3, weight: 8, signed: 8, val: '0' },
          { bit: 2, weight: 4, signed: 4, val: '1' },
          { bit: 1, weight: 2, signed: 2, val: '0' },
          { bit: 0, weight: 1, signed: 1, val: '1', isLsb: true }
        ].map((item, idx) => {
          const x = 50 + idx * 80;
          return (
            <g key={item.bit}>
              {/* Bit Position Header */}
              <text x={x + 35} y={50} fill={item.isMsb ? '#F43F5E' : '#94A3B8'} fontSize="9" fontWeight="700" textAnchor="middle">
                {item.isMsb ? 'b7 (MSB)' : item.isLsb ? 'b0 (LSB)' : `b${item.bit}`}
              </text>

              {/* Bit Value Box */}
              <rect
                x={x}
                y={58}
                width={70}
                height={55}
                rx={6}
                fill={item.val === '1' ? (item.isMsb ? '#4C0519' : '#064E3B') : '#1E293B'}
                stroke={item.val === '1' ? (item.isMsb ? '#FB7185' : '#34D399') : '#475569'}
                strokeWidth={1.5}
              />
              <text
                x={x + 35}
                y={95}
                fill={item.val === '1' ? '#FFFFFF' : '#64748B'}
                fontSize="22"
                fontWeight="900"
                fontFamily="monospace"
                textAnchor="middle"
              >
                {item.val}
              </text>

              {/* Unsigned Weight */}
              <rect x={x} y={120} width={70} height={24} rx={3} fill="#0F172A" stroke="#334155" />
              <text x={x + 35} y={135} fill="#38BDF8" fontSize="8.5" fontWeight="600" textAnchor="middle">
                2^{item.bit} = {item.weight}
              </text>

              {/* Signed Weight */}
              <rect x={x} y={150} width={70} height={24} rx={3} fill={item.isMsb ? '#311018' : '#0F172A'} stroke={item.isMsb ? '#E11D48' : '#334155'} />
              <text x={x + 35} y={165} fill={item.isMsb ? '#FDA4AF' : '#A7F3D0'} fontSize="8.5" fontWeight="700" textAnchor="middle">
                {item.signed > 0 ? `+${item.signed}` : item.signed}
              </text>
            </g>
          );
        })}

        {/* Row Labels (Left side) */}
        <text x="40" y="135" fill="#38BDF8" fontSize="8" fontWeight="700" textAnchor="end">Unsigned:</text>
        <text x="40" y="165" fill="#F43F5E" fontSize="8" fontWeight="700" textAnchor="end">2's Comp:</text>

        {/* Worked Comparison Box */}
        <g transform="translate(50, 190)">
          <rect width="640" height="70" rx="6" fill="#111827" stroke="#374151" />
          
          {/* Example 1: Unsigned Evaluation */}
          <text x="20" y="24" fill="#F9FAFB" fontSize="10" fontWeight="700">
            Binary Pattern: <tspan fill="#34D399" fontFamily="monospace">1101 0101₂</tspan> = <tspan fill="#FBBF24" fontFamily="monospace">0xD5</tspan>
          </text>
          
          <text x="20" y="44" fill="#94A3B8" fontSize="9">
            • <tspan fill="#38BDF8" fontWeight="700">Unsigned Evaluation: </tspan>
            128 + 64 + 0 + 16 + 0 + 4 + 0 + 1 = <tspan fill="#38BDF8" fontWeight="700">213₁₀</tspan> (Range: 0 to 255)
          </text>

          <text x="20" y="58" fill="#94A3B8" fontSize="9">
            • <tspan fill="#FB7185" fontWeight="700">Signed 2's Complement: </tspan>
            <tspan fill="#FB7185" fontWeight="700">-128</tspan> + 64 + 0 + 16 + 0 + 4 + 0 + 1 = <tspan fill="#FB7185" fontWeight="700">-43₁₀</tspan> (Range: -128 to +127)
          </text>
        </g>
      </svg>
    </div>
  );
};
