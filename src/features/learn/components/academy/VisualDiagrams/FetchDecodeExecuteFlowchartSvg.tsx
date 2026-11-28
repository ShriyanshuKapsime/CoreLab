import React from 'react';

export const FetchDecodeExecuteFlowchartSvg: React.FC = () => {
  return (
    <div className="w-full overflow-x-auto py-2">
      <svg
        viewBox="0 0 740 330"
        className="w-full max-w-2xl mx-auto drop-shadow-sm select-none"
        style={{ minWidth: '480px' }}
      >
        <defs>
          <marker id="fcArrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#38BDF8" />
          </marker>
          <marker id="fcArrowG" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 8 5 L 0 9 z" fill="#34D399" />
          </marker>
        </defs>

        <rect width="740" height="330" rx="10" fill="#090E17" stroke="none" />

        <text x="370" y="24" fill="#F9FAFB" fontSize="13" fontWeight="700" textAnchor="middle">
          COMPLETE INSTRUCTION EXECUTION CYCLE &amp; SUB-CYCLES
        </text>

        {/* Phase 1: START / BOOT */}
        <rect x="30" y="45" width="90" height="50" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="1.5" />
        <text x="75" y="68" fill="#F9FAFB" fontSize="11" fontWeight="700" textAnchor="middle">RESET / BOOT</text>
        <text x="75" y="82" fill="#94A3B8" fontSize="8" textAnchor="middle">PC &lt;- 0x00</text>
        <line x1="120" y1="70" x2="160" y2="70" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Phase 2: T0 FETCH */}
        <rect x="160" y="45" width="125" height="50" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <text x="222" y="66" fill="#38BDF8" fontSize="11" fontWeight="700" textAnchor="middle">T0: FETCH</text>
        <text x="222" y="80" fill="#94A3B8" fontSize="8" textAnchor="middle">MAR &lt;- PC, IR &lt;- ROM[MAR]</text>
        <text x="222" y="90" fill="#94A3B8" fontSize="8" textAnchor="middle">PC &lt;- PC + 1</text>
        <line x1="285" y1="70" x2="325" y2="70" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Phase 3: T1 DECODE */}
        <rect x="325" y="45" width="125" height="50" rx="6" fill="#0F172A" stroke="#C084FC" strokeWidth="1.5" />
        <text x="387" y="66" fill="#C084FC" fontSize="11" fontWeight="700" textAnchor="middle">T1: DECODE</text>
        <text x="387" y="80" fill="#94A3B8" fontSize="8" textAnchor="middle">Opcode &lt;- IR[7:0]</text>
        <text x="387" y="90" fill="#94A3B8" fontSize="8" textAnchor="middle">Select MUX &amp; ALU lines</text>
        <line x1="450" y1="70" x2="490" y2="70" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Phase 4: T2 EXECUTE */}
        <rect x="490" y="45" width="125" height="50" rx="6" fill="#0F172A" stroke="#34D399" strokeWidth="1.5" />
        <text x="552" y="66" fill="#34D399" fontSize="11" fontWeight="700" textAnchor="middle">T2: EXECUTE</text>
        <text x="552" y="80" fill="#94A3B8" fontSize="8" textAnchor="middle">ALU computes sum/diff</text>
        <text x="552" y="90" fill="#94A3B8" fontSize="8" textAnchor="middle">Flags latched [Z,C,N,V]</text>

        {/* Turn down to T3/T4 */}
        <line x1="615" y1="70" x2="655" y2="70" stroke="#38BDF8" strokeWidth="2" />
        <line x1="655" y1="70" x2="655" y2="135" stroke="#38BDF8" strokeWidth="2" />
        <line x1="655" y1="135" x2="615" y2="135" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Phase 5: T3 MEMORY */}
        <rect x="490" y="110" width="125" height="50" rx="6" fill="#0F172A" stroke="#F59E0B" strokeWidth="1.5" />
        <text x="552" y="131" fill="#FCD34D" fontSize="11" fontWeight="700" textAnchor="middle">T3: MEMORY</text>
        <text x="552" y="145" fill="#94A3B8" fontSize="8" textAnchor="middle">If LOAD: MDR &lt;- RAM[MAR]</text>
        <text x="552" y="155" fill="#94A3B8" fontSize="8" textAnchor="middle">If STORE: RAM[MAR] &lt;- MDR</text>
        <line x1="490" y1="135" x2="450" y2="135" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Phase 6: T4 WRITE-BACK */}
        <rect x="325" y="110" width="125" height="50" rx="6" fill="#0F172A" stroke="#34D399" strokeWidth="1.5" />
        <text x="387" y="131" fill="#34D399" fontSize="11" fontWeight="700" textAnchor="middle">T4: WRITE-BACK</text>
        <text x="387" y="145" fill="#94A3B8" fontSize="8" textAnchor="middle">RegFile &lt;- Central Bus</text>
        <text x="387" y="155" fill="#94A3B8" fontSize="8" textAnchor="middle">Commit computation</text>
        <line x1="325" y1="135" x2="285" y2="135" stroke="#38BDF8" strokeWidth="2" markerEnd="url(#fcArrow)" />

        {/* Decision: HALT or Continue? */}
        <polygon points="222,110 272,135 222,160 172,135" fill="#1E293B" stroke="#E2E8F0" strokeWidth="1.5" />
        <text x="222" y="138" fill="#F9FAFB" fontSize="9" fontWeight="700" textAnchor="middle">HALT?</text>

        {/* HALT Branch */}
        <line x1="172" y1="135" x2="110" y2="135" stroke="#EF4444" strokeWidth="2" markerEnd="url(#fcArrow)" />
        <rect x="30" y="115" width="80" height="40" rx="6" fill="#450A0A" stroke="#EF4444" strokeWidth="1.5" />
        <text x="70" y="139" fill="#FCA5A5" fontSize="10" fontWeight="700" textAnchor="middle">HALTED</text>

        {/* Continue / Loop back to Fetch */}
        <line x1="222" y1="160" x2="222" y2="230" stroke="#34D399" strokeWidth="2" />
        <text x="235" y="185" fill="#34D399" fontSize="9" fontWeight="700">NO</text>

        {/* Interrupt Check Box */}
        <rect x="150" y="230" width="145" height="50" rx="6" fill="#064E3B" stroke="#059669" strokeWidth="1.5" />
        <text x="222" y="252" fill="#ECFDF5" fontSize="10" fontWeight="700" textAnchor="middle">INTERRUPT CHECK</text>
        <text x="222" y="268" fill="#A7F3D0" fontSize="8" textAnchor="middle">Sample INTR signal lines</text>

        {/* Loop back arrow */}
        <line x1="295" y1="255" x2="685" y2="255" stroke="#34D399" strokeWidth="2" />
        <line x1="685" y1="255" x2="685" y2="20" stroke="#34D399" strokeWidth="2" />
        <line x1="685" y1="20" x2="222" y2="20" stroke="#34D399" strokeWidth="2" />
        <line x1="222" y1="20" x2="222" y2="45" stroke="#34D399" strokeWidth="2" markerEnd="url(#fcArrowG)" />

        <text x="490" y="275" fill="#64748B" fontSize="9" textAnchor="middle">
          Sequential execution repeats indefinitely until HALT opcode or power-down.
        </text>
      </svg>
    </div>
  );
};
