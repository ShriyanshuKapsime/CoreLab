import React, { useState } from 'react';

export const InstructionFormatDemo: React.FC = () => {
  const [opcodeBits, setOpcodeBits] = useState<string>('0010'); // ADD
  const [destReg, setDestReg] = useState<string>('00'); // R0
  const [srcReg, setSrcReg] = useState<string>('01'); // R1

  const opcodes: Record<string, { mnemonic: string; desc: string }> = {
    '0001': { mnemonic: 'MOV', desc: 'Copy data between registers or immediate' },
    '0010': { mnemonic: 'ADD', desc: 'Add source register to destination register' },
    '0011': { mnemonic: 'SUB', desc: 'Subtract source register from destination' },
    '0100': { mnemonic: 'AND', desc: 'Bitwise logical AND' },
    '0101': { mnemonic: 'OR', desc: 'Bitwise logical OR' },
    '0110': { mnemonic: 'XOR', desc: 'Bitwise logical exclusive-OR' },
    '0111': { mnemonic: 'INC', desc: 'Increment register by 1' },
    '1000': { mnemonic: 'DEC', desc: 'Decrement register by 1' }
  };

  const regMap: Record<string, string> = {
    '00': 'R0',
    '01': 'R1',
    '10': 'R2',
    '11': 'R3'
  };

  const fullByte = opcodeBits + destReg + srcReg;
  const hexByte = '0x' + parseInt(fullByte, 2).toString(16).toUpperCase().padStart(2, '0');
  const currentOp = opcodes[opcodeBits] || { mnemonic: 'UNK', desc: 'Unknown opcode' };

  return (
    <div className="bg-[#0F172A] border border-[#1F2937] rounded-xl p-5 my-4">
      <div className="flex items-center gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
        <h4 className="text-sm font-bold text-white tracking-wide">
          INTERACTIVE 8-BIT INSTRUCTION WORD BITFIELD SLICER
        </h4>
      </div>

      <p className="text-xs text-slate-400 mb-4">
        Discover how an 8-bit machine instruction byte is decoded into distinct operational bitfields by the Control Unit.
      </p>

      {/* Bitfields Display */}
      <div className="grid grid-cols-8 gap-1.5 mb-3 font-mono text-center">
        {/* Opcode 4 bits */}
        <div className="col-span-4 bg-sky-950/80 border border-sky-500 rounded p-2">
          <span className="text-[10px] text-sky-400 font-bold block mb-1">OPCODE [Bits 7:4]</span>
          <span className="text-lg font-black text-white">{opcodeBits}</span>
          <span className="text-[10px] text-sky-300 block mt-1">{currentOp.mnemonic}</span>
        </div>

        {/* Dest Reg 2 bits */}
        <div className="col-span-2 bg-emerald-950/80 border border-emerald-500 rounded p-2">
          <span className="text-[10px] text-emerald-400 font-bold block mb-1">DEST [3:2]</span>
          <span className="text-lg font-black text-white">{destReg}</span>
          <span className="text-[10px] text-emerald-300 block mt-1">{regMap[destReg]}</span>
        </div>

        {/* Source Reg 2 bits */}
        <div className="col-span-2 bg-amber-950/80 border border-amber-500 rounded p-2">
          <span className="text-[10px] text-amber-400 font-bold block mb-1">SRC [1:0]</span>
          <span className="text-lg font-black text-white">{srcReg}</span>
          <span className="text-[10px] text-amber-300 block mt-1">{regMap[srcReg]}</span>
        </div>
      </div>

      {/* Interactive Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* Select Opcode */}
        <div className="bg-[#1E293B]/60 p-2.5 rounded border border-[#334155]">
          <span className="text-xs font-bold text-slate-300 block mb-1.5">Select Instruction:</span>
          <select
            value={opcodeBits}
            onChange={(e) => setOpcodeBits(e.target.value)}
            className="w-full bg-[#0F172A] border border-[#475569] text-white text-xs rounded p-1.5"
          >
            {Object.entries(opcodes).map(([bits, info]) => (
              <option key={bits} value={bits}>
                {info.mnemonic} ({bits})
              </option>
            ))}
          </select>
        </div>

        {/* Select Dest */}
        <div className="bg-[#1E293B]/60 p-2.5 rounded border border-[#334155]">
          <span className="text-xs font-bold text-slate-300 block mb-1.5">Destination Register:</span>
          <select
            value={destReg}
            onChange={(e) => setDestReg(e.target.value)}
            className="w-full bg-[#0F172A] border border-[#475569] text-white text-xs rounded p-1.5"
          >
            {Object.entries(regMap).map(([bits, name]) => (
              <option key={bits} value={bits}>
                {name} ({bits})
              </option>
            ))}
          </select>
        </div>

        {/* Select Source */}
        <div className="bg-[#1E293B]/60 p-2.5 rounded border border-[#334155]">
          <span className="text-xs font-bold text-slate-300 block mb-1.5">Source Register:</span>
          <select
            value={srcReg}
            onChange={(e) => setSrcReg(e.target.value)}
            className="w-full bg-[#0F172A] border border-[#475569] text-white text-xs rounded p-1.5"
          >
            {Object.entries(regMap).map(([bits, name]) => (
              <option key={bits} value={bits}>
                {name} ({bits})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assembled Output Banner */}
      <div className="bg-[#0B0F19] p-3 rounded-lg border border-[#1E293B] flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">Decoded Assembly Instruction</span>
          <div className="text-lg font-black font-mono text-emerald-400">
            {currentOp.mnemonic} {regMap[destReg]}, {regMap[srcReg]}
          </div>
          <span className="text-[11px] text-slate-400">{currentOp.desc}</span>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-slate-400">Machine Code Hex</span>
          <div className="text-xl font-black font-mono text-amber-400">{hexByte}</div>
          <span className="text-[10px] font-mono text-slate-400">Binary: {fullByte}</span>
        </div>
      </div>
    </div>
  );
};
