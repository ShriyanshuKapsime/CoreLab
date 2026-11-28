import React from 'react';

export const HarvardVsVonNeumannSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-1">
      <svg viewBox="0 0 740 310" className="w-full max-w-2xl mx-auto select-none" style={{ minWidth: '500px' }}>
        <defs>
          <marker id="hvnArrowB" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="hvnArrowG" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
          <marker id="hvnArrowR" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#F43F5E" />
          </marker>
        </defs>

        <rect width="740" height="310" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="12" fontWeight="700" textAnchor="middle">
          VON NEUMANN VS HARVARD ARCHITECTURE COMPARISON
        </text>

        {/* LEFT PANEL: VON NEUMANN */}
        <rect x="25" y="42" width="335" height="235" rx="8" fill="#111827" stroke="#334155" strokeWidth="1" />
        <rect x="35" y="52" width="315" height="22" rx="4" fill="#1E293B" />
        <text x="192" y="67" fill="#FCA5A5" fontSize="10" fontWeight="700" textAnchor="middle">
          1. VON NEUMANN ARCHITECTURE (Unified Memory)
        </text>

        {/* CPU Box */}
        <rect x="45" y="90" width="100" height="110" rx="6" fill="#1E293B" stroke="#64748B" />
        <text x="95" y="115" fill="#F9FAFB" fontSize="11" fontWeight="700" textAnchor="middle">CPU Core</text>
        <text x="95" y="135" fill="#94A3B8" fontSize="8" textAnchor="middle">Control Unit</text>
        <text x="95" y="150" fill="#94A3B8" fontSize="8" textAnchor="middle">&amp; ALU</text>
        <text x="95" y="180" fill="#38BDF8" fontSize="8" textAnchor="middle">PC / Registers</text>

        {/* Unified Memory Box */}
        <rect x="235" y="90" width="110" height="110" rx="6" fill="#1C1917" stroke="#F59E0B" />
        <text x="290" y="115" fill="#FBBF24" fontSize="10" fontWeight="700" textAnchor="middle">UNIFIED RAM</text>
        <rect x="245" y="125" width="90" height="30" rx="3" fill="#292524" />
        <text x="290" y="143" fill="#E7E5E4" fontSize="8" textAnchor="middle">Instructions (Code)</text>
        <rect x="245" y="160" width="90" height="30" rx="3" fill="#292524" />
        <text x="290" y="178" fill="#E7E5E4" fontSize="8" textAnchor="middle">Data Variables</text>

        {/* Shared Buses */}
        <line x1="145" y1="125" x2="235" y2="125" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#hvnArrowB)" />
        <text x="190" y="120" fill="#38BDF8" fontSize="7.5" fontWeight="600" textAnchor="middle">Address Bus</text>

        <line x1="235" y1="165" x2="145" y2="165" stroke="#F43F5E" strokeWidth="2" markerEnd="url(#hvnArrowR)" />
        <text x="190" y="160" fill="#F87171" fontSize="7.5" fontWeight="600" textAnchor="middle">Shared Data Bus</text>

        {/* Bottleneck Badge */}
        <rect x="45" y="215" width="295" height="48" rx="4" fill="#450A0A" stroke="#DC2626" strokeWidth="1" />
        <text x="192" y="233" fill="#FCA5A5" fontSize="8.5" fontWeight="700" textAnchor="middle">
          VON NEUMANN BOTTLENECK (UNIFIED BUS)
        </text>
        <text x="192" y="250" fill="#FECDD3" fontSize="7.5" textAnchor="middle">
          Cannot fetch next instruction and access data RAM simultaneously.
        </text>

        {/* RIGHT PANEL: HARVARD */}
        <rect x="380" y="42" width="335" height="235" rx="8" fill="#111827" stroke="#059669" strokeWidth="1" />
        <rect x="390" y="52" width="315" height="22" rx="4" fill="#064E3B" />
        <text x="547" y="67" fill="#34D399" fontSize="10" fontWeight="700" textAnchor="middle">
          2. HARVARD ARCHITECTURE (Separated Spaces)
        </text>

        {/* CPU Core */}
        <rect x="400" y="90" width="100" height="110" rx="6" fill="#1E293B" stroke="#34D399" />
        <text x="450" y="115" fill="#F9FAFB" fontSize="11" fontWeight="700" textAnchor="middle">CPU Core</text>
        <text x="450" y="135" fill="#34D399" fontSize="8" textAnchor="middle">CoreLab CPU</text>
        <text x="450" y="150" fill="#94A3B8" fontSize="8" textAnchor="middle">Independent</text>
        <text x="450" y="165" fill="#94A3B8" fontSize="8" textAnchor="middle">Bus Controllers</text>

        {/* Instruction Memory ROM */}
        <rect x="585" y="85" width="115" height="52" rx="4" fill="#022C22" stroke="#059669" />
        <text x="642" y="105" fill="#34D399" fontSize="9" fontWeight="700" textAnchor="middle">INSTRUCTION ROM</text>
        <text x="642" y="122" fill="#A7F3D0" fontSize="8" textAnchor="middle">Dedicated Code Space</text>

        {/* Data RAM */}
        <rect x="585" y="150" width="115" height="52" rx="4" fill="#0F172A" stroke="#38BDF8" />
        <text x="642" y="170" fill="#38BDF8" fontSize="9" fontWeight="700" textAnchor="middle">DATA RAM (256B)</text>
        <text x="642" y="187" fill="#94A3B8" fontSize="8" textAnchor="middle">Dedicated Variable Space</text>

        {/* Dual Independent Buses */}
        <line x1="500" y1="110" x2="585" y2="110" stroke="#34D399" strokeWidth="2" markerEnd="url(#hvnArrowG)" />
        <text x="542" y="104" fill="#34D399" fontSize="7.5" fontWeight="600" textAnchor="middle">Instr Bus</text>

        <line x1="500" y1="175" x2="585" y2="175" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#hvnArrowB)" />
        <text x="542" y="169" fill="#38BDF8" fontSize="7.5" fontWeight="600" textAnchor="middle">Data Bus</text>

        {/* Concurrent Advantage Badge */}
        <rect x="400" y="215" width="300" height="48" rx="4" fill="#064E3B" stroke="#10B981" strokeWidth="1" />
        <text x="550" y="233" fill="#ECFDF5" fontSize="8.5" fontWeight="700" textAnchor="middle">
          CONCURRENT DUAL-PORT ACCESS
        </text>
        <text x="550" y="250" fill="#A7F3D0" fontSize="7.5" textAnchor="middle">
          Can fetch next opcode while simultaneously reading/writing RAM.
        </text>

        <text x="370" y="295" fill="#64748B" fontSize="8" textAnchor="middle">
          Modern processors adopt a Modified Harvard design: unified physical RAM with separated L1 Instruction and Data Caches.
        </text>
      </svg>
    </div>
  );
};
