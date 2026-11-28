import React from 'react';

export const PipelineTimingSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-2">
      <svg
        viewBox="0 0 740 330"
        className="w-full max-w-2xl mx-auto drop-shadow-sm select-none"
        style={{ minWidth: '480px' }}
      >
        <rect width="740" height="330" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="13" fontWeight="700" textAnchor="middle">
          CLASSIC 5-STAGE RISC PIPELINE TIMING DIAGRAM (IF, ID, EX, MEM, WB)
        </text>

        {/* Cycle Headers CC1 - CC9 */}
        {['CC1', 'CC2', 'CC3', 'CC4', 'CC5', 'CC6', 'CC7', 'CC8', 'CC9'].map((cc, i) => (
          <g key={cc}>
            <rect x={120 + i * 65} y={40} width={60} height={22} rx={3} fill="#1E293B" stroke="#334155" />
            <text x={150 + i * 65} y={55} fill="#38BDF8" fontSize="10" fontWeight="700" textAnchor="middle">
              {cc}
            </text>
          </g>
        ))}

        {/* 5 Instructions */}
        {[
          { name: 'I1: ADD R0, R1', start: 0, color: '#059669' },
          { name: 'I2: SUB R2, R3', start: 1, color: '#0284C7' },
          { name: 'I3: MOV R1, 42', start: 2, color: '#7C3AED' },
          { name: 'I4: AND R0, R2', start: 3, color: '#D97706' },
          { name: 'I5: STORE [50], R0', start: 4, color: '#DC2626' }
        ].map((inst, rowIdx) => {
          const stages = ['IF', 'ID', 'EX', 'MEM', 'WB'];
          return (
            <g key={inst.name}>
              {/* Row Label */}
              <text x={20} y={92 + rowIdx * 45} fill="#F9FAFB" fontSize="10" fontWeight="600">
                {inst.name}
              </text>

              {/* Pipeline Stage Blocks */}
              {stages.map((stg, stgIdx) => {
                const colIdx = inst.start + stgIdx;
                const x = 120 + colIdx * 65;
                const y = 75 + rowIdx * 45;
                return (
                  <g key={stg}>
                    <rect
                      x={x}
                      y={y}
                      width={60}
                      height={28}
                      rx={4}
                      fill={colIdx === 4 ? '#064E3B' : '#1E293B'}
                      stroke={colIdx === 4 ? '#34D399' : '#475569'}
                      strokeWidth={colIdx === 4 ? 1.5 : 1}
                    />
                    <text
                      x={x + 30}
                      y={y + 18}
                      fill={colIdx === 4 ? '#ECFDF5' : '#E2E8F0'}
                      fontSize="10"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {stg}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}

        {/* Highlight Banner at CC5: Pipeline Full! */}
        <rect x={120 + 4 * 65} y={300} width={60} height={18} rx={3} fill="#064E3B" stroke="#34D399" />
        <text x={150 + 4 * 65} y={312} fill="#34D399" fontSize="8" fontWeight="700" textAnchor="middle">
          PIPELINE FULL
        </text>

        <text x="370" y="318" fill="#94A3B8" fontSize="9" textAnchor="middle">
          At Cycle 5, all 5 stages operate concurrently on 5 independent instructions. Throughput = 1 instruction / cycle.
        </text>
      </svg>
    </div>
  );
};
