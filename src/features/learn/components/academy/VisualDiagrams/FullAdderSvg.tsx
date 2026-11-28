import React from 'react';

export const FullAdderSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 300" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <defs>
          <marker id="faArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
        </defs>

        <rect width="740" height="300" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          1-BIT FULL ADDER LOGIC &amp; 8-BIT RIPPLE CARRY CHAIN
        </text>

        {/* 1-Bit Full Adder Schematic */}
        <g transform="translate(35, 45)">
          <rect width="320" height="175" rx="8" fill="#111827" stroke="#38BDF8" strokeWidth="1.5" />
          <text x="160" y="22" fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">
            1-BIT FULL ADDER GATE ARCHITECTURE
          </text>

          {/* Gate Blocks */}
          <rect x="25" y="45" width="70" height="35" rx="4" fill="#1E293B" stroke="#60A5FA" />
          <text x="60" y="66" fill="#93C5FD" fontSize="9" fontWeight="700" textAnchor="middle">XOR 1</text>

          <rect x="135" y="45" width="70" height="35" rx="4" fill="#1E293B" stroke="#34D399" />
          <text x="170" y="66" fill="#A7F3D0" fontSize="9" fontWeight="700" textAnchor="middle">XOR 2</text>
          
          <rect x="80" y="105" width="65" height="30" rx="4" fill="#1E293B" stroke="#FBBF24" />
          <text x="112" y="124" fill="#FDE68A" fontSize="8" fontWeight="700" textAnchor="middle">AND 1</text>

          <rect x="160" y="105" width="65" height="30" rx="4" fill="#1E293B" stroke="#FBBF24" />
          <text x="192" y="124" fill="#FDE68A" fontSize="8" fontWeight="700" textAnchor="middle">AND 2</text>

          <rect x="240" y="105" width="65" height="30" rx="4" fill="#1E293B" stroke="#F87171" />
          <text x="272" y="124" fill="#FECDD3" fontSize="8" fontWeight="700" textAnchor="middle">OR Gate</text>

          {/* Sum Out */}
          <text x="290" y="67" fill="#34D399" fontSize="11" fontWeight="800">Sum</text>
          {/* Carry Out */}
          <text x="290" y="152" fill="#F87171" fontSize="9" fontWeight="700">C_out</text>

          {/* Mathematical equations */}
          <text x="160" y="162" fill="#94A3B8" fontSize="8" textAnchor="middle">
            Sum = A ⊕ B ⊕ C_in  |  C_out = (A · B) + (C_in · (A ⊕ B))
          </text>
        </g>

        {/* 8-Bit Cascaded Chain */}
        <g transform="translate(380, 45)">
          <rect width="325" height="175" rx="8" fill="#111827" stroke="#059669" strokeWidth="1.5" />
          <text x="162" y="22" fill="#34D399" fontSize="10" fontWeight="700" textAnchor="middle">
            8-BIT RIPPLE CARRY ADDER CASCADING
          </text>

          {/* 4 Cascaded Stages shown */}
          {[0, 1, 2, 3].map((stg) => {
            const x = 20 + stg * 75;
            return (
              <g key={stg}>
                <rect x={x} y={45} width={62} height={85} rx="5" fill="#1E293B" stroke="#334155" />
                <text x={x + 31} y={65} fill="#F9FAFB" fontSize="9" fontWeight="700" textAnchor="middle">
                  FA {stg}
                </text>
                <text x={x + 31} y={80} fill="#94A3B8" fontSize="7.5" textAnchor="middle">
                  A{stg}, B{stg}
                </text>
                <text x={x + 31} y={105} fill="#34D399" fontSize="8.5" fontWeight="700" textAnchor="middle">
                  S{stg}
                </text>

                {/* Carry Arrow between stages */}
                {stg < 3 && (
                  <line x1={x + 62} y1={87} x2={x + 75} y2={87} stroke="#F87171" strokeWidth="2" markerEnd="url(#faArrow)" />
                )}
              </g>
            );
          })}

          <text x="162" y="152" fill="#FCA5A5" fontSize="8" textAnchor="middle">
            Ripple Delay: Carry bit must propagate sequentially from FA0 to FA7.
          </text>
          <text x="162" y="165" fill="#38BDF8" fontSize="8" textAnchor="middle">
            Lookahead Carry Generators (CLA) calculate carries in parallel O(1).
          </text>
        </g>

        {/* Footnote */}
        <text x="370" y="255" fill="#64748B" fontSize="8.5" textAnchor="middle">
          CoreLab 8-bit ALU employs an IC 74LS181-class lookahead carry generator to achieve sub-cycle addition and subtraction.
        </text>
      </svg>
    </div>
  );
};
