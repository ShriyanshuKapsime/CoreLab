import React, { useState } from 'react';

export const BinaryConverterDemo: React.FC = () => {
  const [bits, setBits] = useState<number[]>([0, 0, 1, 0, 1, 0, 1, 0]); // 42 (0x2A)

  const toggleBit = (index: number) => {
    setBits((prev) => {
      const next = [...prev];
      next[index] = next[index] === 1 ? 0 : 1;
      return next;
    });
  };

  const unsignedValue = bits.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 7 - idx), 0);

  // Signed 2's complement
  const signedValue = bits[0] === 1 ? unsignedValue - 256 : unsignedValue;

  const hexValue = '0x' + unsignedValue.toString(16).toUpperCase().padStart(2, '0');
  const binaryString = bits.join('');

  const loadPreset = (val: number) => {
    const clamped = Math.max(0, Math.min(255, val));
    const newBits = [];
    for (let i = 7; i >= 0; i--) {
      newBits.push((clamped >> i) & 1);
    }
    setBits(newBits);
  };

  return (
    <div className="bg-[#0F172A] border border-[#1F2937] rounded-xl p-3.5 sm:p-5 my-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE 8-BIT BINARY &amp; TWO'S COMPLEMENT CONVERTER
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Toggle any bit to see real-time unsigned, signed two's complement, and hexadecimal representations.
          </p>
        </div>

        {/* Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Presets:</span>
          {[
            { label: '0', val: 0 },
            { label: '42', val: 42 },
            { label: '127', val: 127 },
            { label: '128 (-128)', val: 128 },
            { label: '255 (-1)', val: 255 }
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => loadPreset(preset.val)}
              className="px-2 py-0.5 text-xs rounded bg-[#1E293B] hover:bg-[#334155] text-slate-300 font-mono transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bit Switches */}
      <div className="grid grid-cols-8 gap-1 sm:gap-2 mb-4 overflow-x-auto">
        {bits.map((bit, idx) => {
          const power = 7 - idx;
          const weight = Math.pow(2, power);
          const isMSB = idx === 0;

          return (
            <button
              key={idx}
              onClick={() => toggleBit(idx)}
              className={`flex flex-col items-center justify-center p-1 sm:p-2.5 rounded-lg border transition-all text-center ${
                bit === 1
                  ? isMSB
                    ? 'bg-rose-950/60 border-rose-500/80 text-rose-300 shadow-sm shadow-rose-950'
                    : 'bg-emerald-950/60 border-emerald-500/80 text-emerald-300 shadow-sm shadow-emerald-950'
                  : 'bg-[#1E293B]/70 border-[#334155] text-slate-400 hover:border-slate-500'
              }`}
            >
              <span className="text-[10px] font-mono text-slate-400 uppercase">b{power}</span>
              <span className="text-xl font-black font-mono my-0.5">{bit}</span>
              <span className="text-[9px] font-mono text-slate-400">
                {isMSB ? (bit === 1 ? '-128' : '+0') : bit === 1 ? `+${weight}` : '0'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Numerical Results Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#0B0F19] p-3.5 rounded-lg border border-[#1E293B]">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Unsigned (0–255)</span>
          <div className="text-lg font-black font-mono text-emerald-400 mt-0.5">{unsignedValue}</div>
          <span className="text-[10px] text-slate-400">Standard binary sum</span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Signed 2's Comp</span>
          <div className={`text-lg font-black font-mono mt-0.5 ${signedValue < 0 ? 'text-rose-400' : 'text-sky-400'}`}>
            {signedValue > 0 ? `+${signedValue}` : signedValue}
          </div>
          <span className="text-[10px] text-slate-400">Range: -128 to +127</span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Hexadecimal</span>
          <div className="text-lg font-black font-mono text-amber-400 mt-0.5">{hexValue}</div>
          <span className="text-[10px] text-slate-400">2 hex digits (1 byte)</span>
        </div>

        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Binary String</span>
          <div className="text-sm font-black font-mono text-slate-200 mt-1">0b{binaryString}</div>
          <span className="text-[10px] text-slate-400">MSB: b7 | LSB: b0</span>
        </div>
      </div>

      {/* Explanation Tip */}
      <div className="mt-3 text-[11px] text-slate-400 flex items-start gap-2 bg-[#1E293B]/40 p-2.5 rounded border border-[#1E293B]">
        <span className="text-sky-400 font-bold font-mono">[NOTE] Two's Complement Logic:</span>
        <span>
          Bit 7 acts as the sign bit with negative weight <strong>-128</strong>. If b7 is 1, add -128 to the sum of the
          remaining positive bit weights (b6..b0). Notice how <code>11111111</code> evaluates to -128 + 127 ={' '}
          <strong className="text-emerald-300">-1</strong>!
        </span>
      </div>
    </div>
  );
};
