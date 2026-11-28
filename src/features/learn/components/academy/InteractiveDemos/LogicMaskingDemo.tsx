import React, { useState } from 'react';

type LogicOp = 'AND' | 'OR' | 'XOR' | 'SHL' | 'SHR';

export const LogicMaskingDemo: React.FC = () => {
  const [byteA, setByteA] = useState<number[]>([1, 0, 1, 1, 0, 1, 1, 1]); // 0xB7 (183)
  const [byteB, setByteB] = useState<number[]>([0, 0, 0, 0, 1, 1, 1, 1]); // 0x0F (15)
  const [op, setOp] = useState<LogicOp>('AND');

  const toggleBitA = (idx: number) => {
    setByteA((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  const toggleBitB = (idx: number) => {
    setByteB((prev) => {
      const next = [...prev];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  const valA = byteA.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 7 - idx), 0);
  const valB = byteB.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 7 - idx), 0);

  // Compute Result
  let resBits: number[] = [];
  let carryBit = 0;

  switch (op) {
    case 'AND':
      resBits = byteA.map((b, i) => b & byteB[i]);
      break;
    case 'OR':
      resBits = byteA.map((b, i) => b | byteB[i]);
      break;
    case 'XOR':
      resBits = byteA.map((b, i) => b ^ byteB[i]);
      break;
    case 'SHL':
      carryBit = byteA[0];
      resBits = [...byteA.slice(1), 0];
      break;
    case 'SHR':
      carryBit = byteA[7];
      resBits = [0, ...byteA.slice(0, 7)];
      break;
  }

  const resVal = resBits.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 7 - idx), 0);

  const applyPreset = (presetA: number, presetB: number, presetOp: LogicOp) => {
    const toBits = (val: number) => {
      const arr = [];
      for (let i = 7; i >= 0; i--) arr.push((val >> i) & 1);
      return arr;
    };
    setByteA(toBits(presetA));
    setByteB(toBits(presetB));
    setOp(presetOp);
  };

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE BITWISE LOGIC &amp; MASKING PLAYGROUND
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Test AND masking, OR bit-setting, XOR toggling, and bit shifts with live bitwise column alignment.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Masking Recipes:</span>
          <button
            onClick={() => applyPreset(0xb7, 0x0f, 'AND')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Isolate Lower Nibble
          </button>
          <button
            onClick={() => applyPreset(0x04, 0x80, 'OR')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Set MSB (Bit 7)
          </button>
          <button
            onClick={() => applyPreset(0xff, 0xaa, 'XOR')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Toggle Alternating
          </button>
          <button
            onClick={() => applyPreset(0x15, 0x00, 'SHL')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Multiply by 2 (SHL)
          </button>
        </div>
      </div>

      {/* Operation Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {(['AND', 'OR', 'XOR', 'SHL', 'SHR'] as const).map((o) => (
          <button
            key={o}
            onClick={() => setOp(o)}
            className={`px-3 py-1 rounded text-xs font-mono font-bold transition-colors cursor-pointer ${
              op === o
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : 'bg-[#161F2E] text-slate-300 hover:bg-[#1E293B] border border-[#334155]'
            }`}
          >
            {o}
          </button>
        ))}
      </div>

      {/* Bit Columns Matrix */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-4 space-y-3 font-mono">
        {/* Row 1: Operand A */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400">Operand A (R0):</span>
            <span className="text-sky-400 font-bold">
              0x{valA.toString(16).toUpperCase().padStart(2, '0')} ({valA})
            </span>
          </div>
          <div className="grid grid-cols-8 gap-1.5 text-center">
            {byteA.map((bit, idx) => (
              <button
                key={idx}
                onClick={() => toggleBitA(idx)}
                className={`py-2 rounded font-bold text-sm transition-colors cursor-pointer ${
                  bit === 1 ? 'bg-sky-600 text-white' : 'bg-[#161F2E] text-slate-500 border border-[#334155]'
                }`}
              >
                {bit}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Mask B (Only for AND, OR, XOR) */}
        {op !== 'SHL' && op !== 'SHR' ? (
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400">Operand B / Mask (R1):</span>
              <span className="text-purple-400 font-bold">
                0x{valB.toString(16).toUpperCase().padStart(2, '0')} ({valB})
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5 text-center">
              {byteB.map((bit, idx) => (
                <button
                  key={idx}
                  onClick={() => toggleBitB(idx)}
                  className={`py-2 rounded font-bold text-sm transition-colors cursor-pointer ${
                    bit === 1 ? 'bg-purple-600 text-white' : 'bg-[#161F2E] text-slate-500 border border-[#334155]'
                  }`}
                >
                  {bit}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-400 py-1 bg-[#161F2E] rounded px-3 text-center">
            Single-operand shift operation: Shift bits {op === 'SHL' ? 'LEFT (insert 0 at b0)' : 'RIGHT (insert 0 at b7)'}. Carry out: {carryBit}.
          </div>
        )}

        {/* Divider */}
        <div className="border-t border-[#1E293B] pt-2">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-emerald-400 font-bold">Result ({op} output):</span>
            <span className="text-emerald-400 font-bold">
              0x{resVal.toString(16).toUpperCase().padStart(2, '0')} ({resVal})
            </span>
          </div>
          <div className="grid grid-cols-8 gap-1.5 text-center">
            {resBits.map((bit, idx) => (
              <div
                key={idx}
                className={`py-2 rounded font-bold text-sm border ${
                  bit === 1
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500/60'
                    : 'bg-[#0B0F19] text-slate-600 border-slate-800'
                }`}
              >
                {bit}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
