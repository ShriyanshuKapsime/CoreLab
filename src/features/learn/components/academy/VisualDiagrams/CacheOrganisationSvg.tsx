import React from 'react';

export const CacheOrganisationSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 310" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <defs>
          <marker id="cacheArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
        </defs>

        <rect width="740" height="310" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          CACHE MEMORY STRUCTURE &amp; ADDRESS DECOMPOSITION
        </text>

        {/* Memory Address Breakdown Bar */}
        <g transform="translate(70, 45)">
          <text x="300" y="15" fill="#38BDF8" fontSize="9.5" fontWeight="700" textAnchor="middle">
            CPU MEMORY ADDRESS (Split into Tag, Index, Offset)
          </text>

          <g transform="translate(0, 25)">
            <rect x="0" y="0" width="320" height="36" rx="4" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="1.5" />
            <text x="160" y="18" fill="#BAE6FD" fontSize="9.5" fontWeight="700" textAnchor="middle">
              TAG BITS [Address High Bits]
            </text>
            <text x="160" y="30" fill="#38BDF8" fontSize="8" textAnchor="middle">Identifies unique memory block</text>

            <rect x="330" y="0" width="160" height="36" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
            <text x="410" y="18" fill="#A7F3D0" fontSize="9.5" fontWeight="700" textAnchor="middle">
              INDEX [Set/Line]
            </text>
            <text x="410" y="30" fill="#34D399" fontSize="8" textAnchor="middle">Selects cache slot</text>

            <rect x="500" y="0" width="100" height="36" rx="4" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" />
            <text x="550" y="18" fill="#FDE68A" fontSize="9.5" fontWeight="700" textAnchor="middle">
              OFFSET
            </text>
            <text x="550" y="30" fill="#FBBF24" fontSize="8" textAnchor="middle">Byte in block</text>
          </g>
        </g>

        {/* Cache Directory Table */}
        <g transform="translate(70, 130)">
          <rect width="600" height="110" rx="6" fill="#111827" stroke="#334155" />
          
          {/* Table Header */}
          <rect x="10" y="10" width="70" height="22" rx="3" fill="#1E293B" />
          <text x="45" y="24" fill="#94A3B8" fontSize="8.5" fontWeight="700" textAnchor="middle">Valid (V)</text>

          <rect x="90" y="10" width="220" height="22" rx="3" fill="#0C4A6E" />
          <text x="200" y="24" fill="#BAE6FD" fontSize="8.5" fontWeight="700" textAnchor="middle">Tag Field</text>

          <rect x="320" y="10" width="265" height="22" rx="3" fill="#1C1917" />
          <text x="452" y="24" fill="#FDE68A" fontSize="8.5" fontWeight="700" textAnchor="middle">Data Block (Cache Line Bytes)</text>

          {/* Sample Cache Lines */}
          {[
            { valid: '1', tag: '0x1A4', data: '0x42, 0x18, 0x99, 0x00', isHit: true },
            { valid: '1', tag: '0x0B2', data: '0xFF, 0x2A, 0x3C, 0x14', isHit: false },
            { valid: '0', tag: '0x000', data: '[Empty / Stale Line]', isHit: false }
          ].map((row, rIdx) => (
            <g key={rIdx} transform={`translate(10, ${38 + rIdx * 23})`}>
              <rect width="70" height="19" rx="2" fill={row.valid === '1' ? '#064E3B' : '#1E293B'} />
              <text x="35" y="13" fill={row.valid === '1' ? '#34D399' : '#64748B'} fontSize="9" fontWeight="800" textAnchor="middle">{row.valid}</text>

              <rect x="80" y="0" width="220" height="19" rx="2" fill="#0F172A" stroke="#334155" />
              <text x="190" y="13" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">{row.tag}</text>

              <rect x="310" y="0" width="265" height="19" rx="2" fill="#0F172A" stroke="#334155" />
              <text x="442" y="13" fill="#A7F3D0" fontSize="8" fontFamily="monospace" textAnchor="middle">{row.data}</text>
            </g>
          ))}
        </g>

        {/* Comparator Hit/Miss Block */}
        <g transform="translate(70, 255)">
          <rect width="600" height="40" rx="4" fill="#0B0F19" stroke="#1F2937" />
          <text x="15" y="24" fill="#F9FAFB" fontSize="9" fontWeight="700">
            Comparator Check:
          </text>
          <text x="135" y="24" fill="#34D399" fontSize="9" fontWeight="600">
            If (Address Tag == Cache Tag) AND (Valid == 1) &rarr; <tspan fill="#34D399" fontWeight="800">CACHE HIT (1 Cycle)</tspan>
          </text>
          <text x="445" y="24" fill="#F43F5E" fontSize="9" fontWeight="600">
            Else &rarr; <tspan fill="#F43F5E" fontWeight="800">CACHE MISS (Main RAM Access)</tspan>
          </text>
        </g>
      </svg>
    </div>
  );
};
