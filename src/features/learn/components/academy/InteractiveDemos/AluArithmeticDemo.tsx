import React, { useState } from 'react';

type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'NOT' | 'INC' | 'DEC';

export const AluArithmeticDemo: React.FC = () => {
  const [operandA, setOperandA] = useState<number>(18);
  const [operandB, setOperandB] = useState<number>(24);
  const [op, setOp] = useState<AluOp>('ADD');

  // Compute ALU Result
  let rawResult = 0;
  let carryOut = 0;
  let overflow = 0;

  switch (op) {
    case 'ADD':
      rawResult = operandA + operandB;
      carryOut = rawResult > 255 ? 1 : 0;
      // Signed overflow: (pos + pos = neg) or (neg + neg = pos)
      {
        const aSign = (operandA >> 7) & 1;
        const bSign = (operandB >> 7) & 1;
        const rSign = ((rawResult & 0xff) >> 7) & 1;
        overflow = aSign === bSign && aSign !== rSign ? 1 : 0;
      }
      break;

    case 'SUB':
      rawResult = operandA - operandB;
      carryOut = operandA < operandB ? 1 : 0; // Borrow
      {
        const aSign = (operandA >> 7) & 1;
        const bSign = (operandB >> 7) & 1;
        const rSign = ((rawResult & 0xff) >> 7) & 1;
        overflow = aSign !== bSign && aSign !== rSign ? 1 : 0;
      }
      break;

    case 'AND':
      rawResult = operandA & operandB;
      break;

    case 'OR':
      rawResult = operandA | operandB;
      break;

    case 'XOR':
      rawResult = operandA ^ operandB;
      break;

    case 'NOT':
      rawResult = ~operandA;
      break;

    case 'INC':
      rawResult = operandA + 1;
      carryOut = rawResult > 255 ? 1 : 0;
      break;

    case 'DEC':
      rawResult = operandA - 1;
      carryOut = operandA === 0 ? 1 : 0;
      break;
  }

  const result8Bit = (rawResult + 256) % 256;
  const zeroFlag = result8Bit === 0 ? 1 : 0;
  const negativeFlag = (result8Bit >> 7) & 1;

  return (
    <div className="bg-[#0F172A] border border-[#1F2937] rounded-xl p-5 my-4">
      <div className="flex items-center gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
        <h4 className="text-sm font-bold text-white tracking-wide">
          INTERACTIVE 8-BIT ALU TESTBENCH &amp; STATUS FLAGS
        </h4>
      </div>

      {/* Operands & Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        {/* Operand A */}
        <div className="bg-[#1E293B]/60 p-3 rounded-lg border border-[#334155]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-300">Operand A (Input A)</span>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              0x{operandA.toString(16).toUpperCase().padStart(2, '0')} ({operandA})
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="255"
            value={operandA}
            onChange={(e) => setOperandA(Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />
          <div className="text-[10px] font-mono text-slate-400 mt-1">
            Bin: {operandA.toString(2).padStart(8, '0')}
          </div>
        </div>

        {/* Operation Selector */}
        <div className="bg-[#1E293B]/60 p-3 rounded-lg border border-[#334155] flex flex-col justify-between">
          <span className="text-xs font-bold text-slate-300 mb-1">ALU Function Code</span>
          <div className="grid grid-cols-4 gap-1">
            {(['ADD', 'SUB', 'AND', 'OR', 'XOR', 'NOT', 'INC', 'DEC'] as AluOp[]).map((opName) => (
              <button
                key={opName}
                onClick={() => setOp(opName)}
                className={`px-1.5 py-1 text-xs font-mono font-bold rounded transition-colors ${
                  op === opName
                    ? 'bg-sky-500 text-slate-950 shadow'
                    : 'bg-[#0F172A] text-slate-300 hover:bg-[#334155]'
                }`}
              >
                {opName}
              </button>
            ))}
          </div>
        </div>

        {/* Operand B */}
        <div className="bg-[#1E293B]/60 p-3 rounded-lg border border-[#334155]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-300">Operand B (Input B)</span>
            <span className="text-xs font-mono text-sky-400 font-bold">
              0x{operandB.toString(16).toUpperCase().padStart(2, '0')} ({operandB})
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="255"
            value={operandB}
            onChange={(e) => setOperandB(Number(e.target.value))}
            disabled={op === 'NOT' || op === 'INC' || op === 'DEC'}
            className="w-full accent-sky-500 cursor-pointer disabled:opacity-40"
          />
          <div className="text-[10px] font-mono text-slate-400 mt-1">
            Bin: {operandB.toString(2).padStart(8, '0')}
          </div>
        </div>
      </div>

      {/* ALU Result Box */}
      <div className="bg-[#0B0F19] border border-[#1E293B] rounded-lg p-3.5 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400">8-Bit ALU Result</span>
          <div className="text-2xl font-black font-mono text-white mt-0.5">
            0x{result8Bit.toString(16).toUpperCase().padStart(2, '0')}{' '}
            <span className="text-slate-400 text-sm font-normal">({result8Bit})</span>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Binary: {result8Bit.toString(2).padStart(8, '0')}
          </div>
        </div>

        {/* Flags Badges */}
        <div className="flex items-center gap-2">
          <div
            className={`px-3 py-1.5 rounded-lg border text-center font-mono ${
              zeroFlag ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300' : 'bg-[#1E293B] border-slate-700 text-slate-500'
            }`}
          >
            <div className="text-[10px] uppercase font-bold">Z (Zero)</div>
            <div className="text-base font-black">{zeroFlag}</div>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg border text-center font-mono ${
              carryOut ? 'bg-amber-950/80 border-amber-500 text-amber-300' : 'bg-[#1E293B] border-slate-700 text-slate-500'
            }`}
          >
            <div className="text-[10px] uppercase font-bold">C (Carry)</div>
            <div className="text-base font-black">{carryOut}</div>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg border text-center font-mono ${
              negativeFlag ? 'bg-rose-950/80 border-rose-500 text-rose-300' : 'bg-[#1E293B] border-slate-700 text-slate-500'
            }`}
          >
            <div className="text-[10px] uppercase font-bold">N (Neg)</div>
            <div className="text-base font-black">{negativeFlag}</div>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg border text-center font-mono ${
              overflow ? 'bg-purple-950/80 border-purple-500 text-purple-300' : 'bg-[#1E293B] border-slate-700 text-slate-500'
            }`}
          >
            <div className="text-[10px] uppercase font-bold">V (Over)</div>
            <div className="text-base font-black">{overflow}</div>
          </div>
        </div>
      </div>

      {/* Mathematical Breakdown */}
      <div className="text-[11px] text-slate-400 bg-[#1E293B]/40 p-2.5 rounded border border-[#1E293B]">
        <strong>Explanation: </strong>
        {op === 'ADD' && `${operandA} + ${operandB} = ${rawResult}. `}
        {op === 'SUB' && `${operandA} - ${operandB} = ${rawResult}. `}
        {zeroFlag === 1 ? 'Result is exactly zero, so Z flag is asserted (1). ' : 'Result is non-zero (Z=0). '}
        {carryOut === 1 ? 'Unsigned overflow/borrow detected, C flag asserted (1). ' : 'No unsigned carry (C=0). '}
        {negativeFlag === 1 ? 'Bit 7 is 1, indicating negative 2s complement number (N=1). ' : 'Bit 7 is 0 (N=0). '}
        {overflow === 1 ? 'Signed overflow occurred! Two operands of same sign produced opposing result sign (V=1).' : ''}
      </div>
    </div>
  );
};
