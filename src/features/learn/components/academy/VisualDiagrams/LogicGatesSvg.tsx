import React from 'react';

export const LogicGatesSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 310" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <rect width="740" height="310" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          FUNDAMENTAL LOGIC GATES &amp; BOOLEAN ALGEBRA
        </text>

        {/* 6 Gates Grid (2 rows x 3 columns) */}
        {[
          { name: 'AND GATE', eq: 'Y = A · B', symbol: 'AND', color: '#38BDF8', tt: [['0','0','0'], ['0','1','0'], ['1','0','0'], ['1','1','1']] },
          { name: 'OR GATE', eq: 'Y = A + B', symbol: 'OR', color: '#34D399', tt: [['0','0','0'], ['0','1','1'], ['1','0','1'], ['1','1','1']] },
          { name: 'XOR GATE', eq: 'Y = A ⊕ B', symbol: 'XOR', color: '#A855F7', tt: [['0','0','0'], ['0','1','1'], ['1','0','1'], ['1','1','0']] },
          { name: 'NOT GATE', eq: 'Y = A̅', symbol: 'NOT', color: '#F59E0B', tt: [['0','—','1'], ['1','—','0']] },
          { name: 'NAND GATE', eq: 'Y = (A · B)̅', symbol: 'NAND', color: '#F43F5E', tt: [['0','0','1'], ['0','1','1'], ['1','0','1'], ['1','1','0']] },
          { name: 'NOR GATE', eq: 'Y = (A + B)̅', symbol: 'NOR', color: '#EC4899', tt: [['0','0','1'], ['0','1','0'], ['1','0','0'], ['1','1','0']] }
        ].map((gate, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const x = 30 + col * 230;
          const y = 45 + row * 125;

          return (
            <g key={gate.name}>
              <rect x={x} y={y} width={215} height={115} rx="6" fill="#111827" stroke="#334155" />
              
              {/* Header */}
              <text x={x + 12} y={y + 20} fill={gate.color} fontSize="9.5" fontWeight="700">
                {gate.name}
              </text>
              <text x={x + 203} y={y + 20} fill="#E2E8F0" fontSize="9" fontWeight="600" textAnchor="end">
                {gate.eq}
              </text>

              {/* Schematic Icon Symbol Box */}
              <rect x={x + 12} y={y + 32} width={75} height={70} rx="4" fill="#0F172A" stroke={gate.color} strokeWidth="1" />
              <text x={x + 49} y={y + 72} fill="#FFFFFF" fontSize="13" fontWeight="900" textAnchor="middle" letterSpacing="0.5">
                {gate.symbol}
              </text>

              {/* Truth Table */}
              <g transform={`translate(${x + 95}, ${y + 32})`}>
                <rect width={108} height={70} rx="4" fill="#0B0F19" stroke="#1F2937" />
                <text x="18" y="14" fill="#94A3B8" fontSize="7.5" fontWeight="700" textAnchor="middle">A</text>
                <text x="45" y="14" fill="#94A3B8" fontSize="7.5" fontWeight="700" textAnchor="middle">B</text>
                <text x="82" y="14" fill={gate.color} fontSize="7.5" fontWeight="700" textAnchor="middle">OUT</text>
                <line x1="0" y1="18" x2="108" y2="18" stroke="#334155" strokeWidth="0.8" />

                {gate.tt.map((rowVals, rIdx) => (
                  <g key={rIdx} transform={`translate(0, ${28 + rIdx * 11})`}>
                    <text x="18" y="0" fill="#CBD5E1" fontSize="7.5" font-family="monospace" textAnchor="middle">{rowVals[0]}</text>
                    <text x="45" y="0" fill="#CBD5E1" fontSize="7.5" font-family="monospace" textAnchor="middle">{rowVals[1]}</text>
                    <text x="82" y="0" fill={rowVals[2] === '1' ? '#34D399' : '#94A3B8'} fontSize="7.5" fontWeight="700" font-family="monospace" textAnchor="middle">
                      {rowVals[2]}
                    </text>
                  </g>
                ))}
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
