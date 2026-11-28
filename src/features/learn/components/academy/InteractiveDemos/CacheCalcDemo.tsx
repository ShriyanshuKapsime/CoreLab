import React, { useState } from 'react';

export const CacheCalcDemo: React.FC = () => {
  const [addressHex, setAddressHex] = useState<string>('3F4C');
  const [cacheSizeKB, setCacheSizeKB] = useState<number>(4); // 4 KB
  const [blockSizeB, setBlockSizeB] = useState<number>(16); // 16 Bytes
  const [assoc, setAssoc] = useState<number>(1); // 1: Direct-Mapped, 2: 2-Way, 4: 4-Way

  // AMAT state
  const [hitTimeNs, setHitTimeNs] = useState<number>(1.0);
  const [missRatePct, setMissRatePct] = useState<number>(5.0);
  const [missPenaltyNs, setMissPenaltyNs] = useState<number>(60);

  // Address parsing (16-bit address space for clarity)
  const addrInt = parseInt(addressHex, 16) || 0;
  const clampedAddr = addrInt & 0xffff;
  const binary16 = clampedAddr.toString(2).padStart(16, '0');

  // Cache address fields calculations
  const totalCacheBytes = cacheSizeKB * 1024;
  const offsetBits = Math.round(Math.log2(blockSizeB));
  const numLines = totalCacheBytes / blockSizeB;
  const numSets = numLines / assoc;
  const indexBits = Math.max(0, Math.round(Math.log2(numSets)));
  const tagBits = Math.max(0, 16 - (indexBits + offsetBits));

  // Bitfield slices
  const tagBinary = binary16.slice(0, tagBits);
  const indexBinary = binary16.slice(tagBits, tagBits + indexBits);
  const offsetBinary = binary16.slice(tagBits + indexBits);

  const tagVal = tagBinary ? parseInt(tagBinary, 2) : 0;
  const indexVal = indexBinary ? parseInt(indexBinary, 2) : 0;
  const offsetVal = offsetBinary ? parseInt(offsetBinary, 2) : 0;

  // AMAT calculation
  const amat = hitTimeNs + (missRatePct / 100) * missPenaltyNs;

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE CACHE ADDRESS SLICER &amp; AMAT LABORATORY
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure cache architecture geometry, dissect 16-bit memory addresses into Tag/Index/Offset, and calculate AMAT.
          </p>
        </div>

        {/* Preset Addresses */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Sample Addresses:</span>
          {['3F4C', 'A020', '00FF', '81C4'].map((s) => (
            <button
              key={s}
              onClick={() => setAddressHex(s)}
              className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
            >
              0x{s}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Left: Cache Config & Slicer, Right: AMAT Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Cache Geometry & Bit Slicing */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 font-mono block mb-3">
            Cache Geometry Configuration
          </span>

          <div className="grid grid-cols-3 gap-2 mb-3">
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Cache Size</label>
              <select
                value={cacheSizeKB}
                onChange={(e) => setCacheSizeKB(Number(e.target.value))}
                className="w-full bg-[#161F2E] border border-[#334155] rounded px-2 py-1.5 text-xs text-white font-mono"
              >
                <option value={1}>1 KB</option>
                <option value={2}>2 KB</option>
                <option value={4}>4 KB</option>
                <option value={8}>8 KB</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Block Size</label>
              <select
                value={blockSizeB}
                onChange={(e) => setBlockSizeB(Number(e.target.value))}
                className="w-full bg-[#161F2E] border border-[#334155] rounded px-2 py-1.5 text-xs text-white font-mono"
              >
                <option value={8}>8 B</option>
                <option value={16}>16 B</option>
                <option value={32}>32 B</option>
                <option value={64}>64 B</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Associativity</label>
              <select
                value={assoc}
                onChange={(e) => setAssoc(Number(e.target.value))}
                className="w-full bg-[#161F2E] border border-[#334155] rounded px-2 py-1.5 text-xs text-white font-mono"
              >
                <option value={1}>Direct-Mapped</option>
                <option value={2}>2-Way Set</option>
                <option value={4}>4-Way Set</option>
              </select>
            </div>
          </div>

          {/* Address Input */}
          <div className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] text-slate-400 font-mono">16-Bit Memory Address (Hex)</label>
              <span className="text-[10px] font-mono text-emerald-400">0x{addressHex.padStart(4, '0')}</span>
            </div>
            <input
              type="text"
              maxLength={4}
              value={addressHex}
              onChange={(e) => setAddressHex(e.target.value.replace(/[^0-9a-fA-F]/g, ''))}
              className="w-full bg-[#0B0F19] border border-[#1E293B] rounded px-3 py-1.5 text-xs font-mono text-white tracking-widest uppercase focus:border-sky-500 outline-none"
            />
          </div>

          {/* Sliced Address Display */}
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 font-mono block">Hardware Address Breakdown:</span>
            <div className="grid grid-cols-12 gap-1 text-center font-mono text-xs">
              {/* TAG */}
              <div
                style={{ gridColumn: `span ${Math.max(2, Math.min(6, tagBits))}` }}
                className="bg-purple-950/80 border border-purple-500/50 rounded p-1.5"
              >
                <span className="text-[9px] text-purple-300 block font-bold">TAG ({tagBits}b)</span>
                <span className="text-white font-bold block truncate">{tagBinary}</span>
                <span className="text-[10px] text-purple-200">0x{tagVal.toString(16).toUpperCase()}</span>
              </div>

              {/* INDEX */}
              <div
                style={{ gridColumn: `span ${Math.max(2, Math.min(6, indexBits))}` }}
                className="bg-sky-950/80 border border-sky-500/50 rounded p-1.5"
              >
                <span className="text-[9px] text-sky-300 block font-bold">INDEX ({indexBits}b)</span>
                <span className="text-white font-bold block truncate">{indexBinary}</span>
                <span className="text-[10px] text-sky-200">Set {indexVal}</span>
              </div>

              {/* OFFSET */}
              <div
                style={{ gridColumn: `span ${Math.max(2, Math.min(6, offsetBits))}` }}
                className="bg-emerald-950/80 border border-emerald-500/50 rounded p-1.5"
              >
                <span className="text-[9px] text-emerald-300 block font-bold">OFFSET ({offsetBits}b)</span>
                <span className="text-white font-bold block truncate">{offsetBinary}</span>
                <span className="text-[10px] text-emerald-200">Byte {offsetVal}</span>
              </div>
            </div>
            <div className="text-[10px] text-slate-500 text-center font-mono pt-1">
              {tagBits} Tag bits + {indexBits} Index bits ({numSets} sets) + {offsetBits} Offset bits = 16 bits total
            </div>
          </div>
        </div>

        {/* Right: AMAT Calculator */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono block mb-3">
              Average Memory Access Time (AMAT)
            </span>

            {/* AMAT Formula Box */}
            <div className="bg-[#0B0F19] border border-[#1E293B] rounded p-2.5 mb-3 text-center">
              <span className="text-[10px] font-mono text-slate-400 block mb-1">
                AMAT = Hit Time + (Miss Rate × Miss Penalty)
              </span>
              <div className="text-xl font-mono font-black text-emerald-400">
                {amat.toFixed(2)} ns
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                = {hitTimeNs.toFixed(1)} ns + ({(missRatePct / 100).toFixed(2)} × {missPenaltyNs} ns)
              </div>
            </div>

            {/* Sliders */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">L1 Cache Hit Time</span>
                  <span className="font-mono text-white">{hitTimeNs.toFixed(1)} ns</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={4.0}
                  step={0.1}
                  value={hitTimeNs}
                  onChange={(e) => setHitTimeNs(Number(e.target.value))}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Cache Miss Rate</span>
                  <span className="font-mono text-white">{missRatePct.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={25.0}
                  step={0.5}
                  value={missRatePct}
                  onChange={(e) => setMissRatePct(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">DRAM Miss Penalty</span>
                  <span className="font-mono text-white">{missPenaltyNs} ns</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={120}
                  step={5}
                  value={missPenaltyNs}
                  onChange={(e) => setMissPenaltyNs(Number(e.target.value))}
                  className="w-full accent-purple-400"
                />
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-[#1E293B] pt-2.5 mt-3">
            Reducing miss rate by just 2% saves {(0.02 * missPenaltyNs).toFixed(1)} ns on every memory access!
          </div>
        </div>
      </div>
    </div>
  );
};
