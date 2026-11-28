import React from 'react';

export const MemoryHierarchyPyramidSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-2">
      <svg
        viewBox="0 0 740 340"
        className="w-full max-w-2xl mx-auto drop-shadow-sm select-none"
        style={{ minWidth: '480px' }}
      >
        <rect width="740" height="340" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="26" fill="#F9FAFB" fontSize="13" fontWeight="700" textAnchor="middle">
          THE MEMORY HIERARCHY PYRAMID: SPEED, CAPACITY &amp; COST
        </text>

        {/* Level 1: CPU Registers (Apex) */}
        <polygon points="370,42 450,90 290,90" fill="#059669" stroke="#34D399" strokeWidth="1.5" />
        <text x="370" y="72" fill="#ECFDF5" fontSize="11" fontWeight="700" textAnchor="middle">CPU Registers</text>
        <text x="370" y="84" fill="#D1FAE5" fontSize="8" textAnchor="middle">&lt; 1 KB | ~0.5 ns</text>

        {/* Level 2: L1 / L2 / L3 SRAM Caches */}
        <polygon points="290,92 450,92 500,150 240,150" fill="#0F766E" stroke="#2DD4BF" strokeWidth="1.5" />
        <text x="370" y="118" fill="#F0FDFA" fontSize="11" fontWeight="700" textAnchor="middle">SRAM Caches (L1, L2, L3)</text>
        <text x="370" y="132" fill="#CCFBF1" fontSize="9" textAnchor="middle">32 KB – 64 MB | 1 – 15 ns | Static CMOS 6T</text>

        {/* Level 3: Main Memory DRAM */}
        <polygon points="240,152 500,152 560,225 180,225" fill="#1E3A8A" stroke="#60A5FA" strokeWidth="1.5" />
        <text x="370" y="184" fill="#EFF6FF" fontSize="12" fontWeight="700" textAnchor="middle">Main Memory (DRAM)</text>
        <text x="370" y="200" fill="#DBEAFE" fontSize="9" textAnchor="middle">8 GB – 128 GB | 50 – 80 ns | 1T-1C Dynamic Storage</text>
        <text x="370" y="214" fill="#93C5FD" fontSize="8" textAnchor="middle">(CoreLab simulates 256-Byte Physical Harvard RAM at this layer)</text>

        {/* Level 4: Secondary Storage SSD / NVMe */}
        <polygon points="180,227 560,227 620,290 120,290" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
        <text x="370" y="254" fill="#F8FAFC" fontSize="11" fontWeight="700" textAnchor="middle">Secondary Storage (NVMe SSD / Flash / HDD)</text>
        <text x="370" y="270" fill="#CBD5E1" fontSize="9" textAnchor="middle">512 GB – 8 TB | 10,000 – 100,000 ns | Non-Volatile Block Storage</text>

        {/* SIDE INDICATORS */}
        {/* Left Side: Speed & Cost Arrow (Pointing UP) */}
        <line x1="60" y1="280" x2="60" y2="55" stroke="#34D399" strokeWidth="2.5" />
        <polygon points="60,45 54,58 66,58" fill="#34D399" />
        <text x="65" y="165" fill="#34D399" fontSize="10" fontWeight="700" transform="rotate(-90, 65, 165)">
          HIGHER SPEED &amp; HIGHER COST / BIT ▲
        </text>

        {/* Right Side: Capacity Arrow (Pointing DOWN) */}
        <line x1="680" y1="55" x2="680" y2="280" stroke="#38BDF8" strokeWidth="2.5" />
        <polygon points="680,290 674,277 686,277" fill="#38BDF8" />
        <text x="675" y="165" fill="#38BDF8" fontSize="10" fontWeight="700" transform="rotate(90, 675, 165)">
          LARGER STORAGE CAPACITY ▼
        </text>

        {/* Footnote */}
        <text x="370" y="320" fill="#64748B" fontSize="9" textAnchor="middle">
          Principle of Locality (Temporal &amp; Spatial) allows 95%+ of memory requests to hit in fast upper cache levels.
        </text>
      </svg>
    </div>
  );
};
