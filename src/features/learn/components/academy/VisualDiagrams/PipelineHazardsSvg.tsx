import React from 'react';

export const PipelineHazardsSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 310" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <defs>
          <marker id="fwdArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
        </defs>

        <rect width="740" height="310" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          DATA HAZARD (RAW): UNFORWARDED STALL VS HARDWARE FORWARDING
        </text>

        {/* CASE A: UNFORWARDED (STALLS REQUIRED) */}
        <g transform="translate(35, 45)">
          <rect width="670" height="110" rx="6" fill="#111827" stroke="#EF4444" strokeWidth="1" />
          <text x="15" y="20" fill="#F87171" fontSize="9.5" fontWeight="700">
            CASE A: Without Forwarding &rarr; 2 Stall Cycles Injected (Bubbles)
          </text>

          {/* Clock cycle labels CC1 to CC7 */}
          {['CC1', 'CC2', 'CC3', 'CC4', 'CC5', 'CC6', 'CC7'].map((cc, i) => (
            <text key={cc} x={180 + i * 65} y={20} fill="#94A3B8" fontSize="8" font-family="monospace">
              {cc}
            </text>
          ))}

          {/* I1: ADD R1, R2, R3 */}
          <text x="15" y="48" fill="#F9FAFB" fontSize="8.5" fontWeight="600">I1: ADD R1, R2, R3 (Writes R1 in WB)</text>
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((stg, i) => (
            <g key={stg} transform={`translate(${165 + i * 65}, 35)`}>
              <rect width="55" height="18" rx="2" fill={stg === 'WB' ? '#064E3B' : '#1E293B'} stroke={stg === 'WB' ? '#34D399' : '#334155'} />
              <text x="27" y="12" fill={stg === 'WB' ? '#34D399' : '#CBD5E1'} fontSize="8" fontWeight="700" textAnchor="middle">{stg}</text>
            </g>
          ))}

          {/* I2: SUB R4, R1, R5 (Depends on R1) */}
          <text x="15" y="80" fill="#FCA5A5" fontSize="8.5" fontWeight="600">I2: SUB R4, R1, R5 (Needs R1 in ID)</text>
          {[
            { stg: 'IF', cycle: 1, isBubble: false },
            { stg: 'STALL', cycle: 2, isBubble: true },
            { stg: 'STALL', cycle: 3, isBubble: true },
            { stg: 'ID', cycle: 4, isBubble: false },
            { stg: 'EX', cycle: 5, isBubble: false },
            { stg: 'MEM', cycle: 6, isBubble: false }
          ].map((item, idx) => (
            <g key={idx} transform={`translate(${165 + item.cycle * 65}, 67)`}>
              <rect width="55" height="18" rx="2" fill={item.isBubble ? '#450A0A' : '#1E293B'} stroke={item.isBubble ? '#EF4444' : '#334155'} />
              <text x="27" y="12" fill={item.isBubble ? '#FCA5A5' : '#CBD5E1'} fontSize="7.5" fontWeight="700" textAnchor="middle">
                {item.stg}
              </text>
            </g>
          ))}
        </g>

        {/* CASE B: WITH HARDWARE FORWARDING (ZERO STALLS) */}
        <g transform="translate(35, 170)">
          <rect width="670" height="110" rx="6" fill="#111827" stroke="#10B981" strokeWidth="1" />
          <text x="15" y="20" fill="#34D399" fontSize="9.5" fontWeight="700">
            CASE B: With Hardware Forwarding (Bypassing) &rarr; ZERO Stall Cycles!
          </text>

          {/* I1 */}
          <text x="15" y="48" fill="#F9FAFB" fontSize="8.5" fontWeight="600">I1: ADD R1, R2, R3 (Result in EX/MEM)</text>
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((stg, i) => (
            <g key={stg} transform={`translate(${165 + i * 65}, 35)`}>
              <rect width="55" height="18" rx="2" fill={stg === 'EX' ? '#0F766E' : '#1E293B'} stroke={stg === 'EX' ? '#2DD4BF' : '#334155'} />
              <text x="27" y="12" fill={stg === 'EX' ? '#5EEAD4' : '#CBD5E1'} fontSize="8" fontWeight="700" textAnchor="middle">{stg}</text>
            </g>
          ))}

          {/* I2 with Forwarding */}
          <text x="15" y="80" fill="#A7F3D0" fontSize="8.5" fontWeight="600">I2: SUB R4, R1, R5 (Executes on CC4!)</text>
          {['IF', 'ID', 'EX', 'MEM', 'WB'].map((stg, i) => (
            <g key={stg} transform={`translate(${165 + (i + 1) * 65}, 67)`}>
              <rect width="55" height="18" rx="2" fill={stg === 'EX' ? '#064E3B' : '#1E293B'} stroke={stg === 'EX' ? '#34D399' : '#334155'} />
              <text x="27" y="12" fill={stg === 'EX' ? '#34D399' : '#CBD5E1'} fontSize="8" fontWeight="700" textAnchor="middle">{stg}</text>
            </g>
          ))}

          {/* Forwarding Bypass Arrow from I1 EX to I2 EX */}
          <path d="M 320 53 Q 340 70 360 67" fill="none" stroke="#34D399" strokeWidth="2.5" markerEnd="url(#fwdArrow)" />
          <text x="365" y="58" fill="#34D399" fontSize="8" fontWeight="800">
            Bypass Bus
          </text>
        </g>
      </svg>
    </div>
  );
};
