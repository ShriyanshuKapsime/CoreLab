import React, { useState } from 'react';

interface StackEntry {
  address: number;
  val: number;
  label?: string;
}

export const StackOperationsDemo: React.FC = () => {
  const [sp, setSp] = useState<number>(0xff);
  const [stack, setStack] = useState<StackEntry[]>([]);
  const [inputValHex, setInputValHex] = useState<string>('2A');
  const [message, setMessage] = useState<string>('Stack initialized at 0xFF (Top of Stack). Empty stack.');

  const handlePush = (label?: string) => {
    if (stack.length >= 6) {
      setMessage('Stack Overflow Warning: Simulated stack depth limit reached!');
      return;
    }
    const val = parseInt(inputValHex, 16) || 0x00;
    const newAddr = sp - 1;
    const newEntry: StackEntry = {
      address: newAddr,
      val,
      label: label || `Data (0x${val.toString(16).toUpperCase()})`
    };
    setStack((prev) => [newEntry, ...prev]);
    setSp(newAddr);
    setMessage(`PUSH: SP decremented to 0x${newAddr.toString(16).toUpperCase()}. Value 0x${val.toString(16).toUpperCase()} written to RAM[${newAddr}].`);
  };

  const handlePop = () => {
    if (stack.length === 0) {
      setMessage('Stack Underflow: Cannot pop from an empty stack!');
      return;
    }
    const popped = stack[0];
    const newAddr = sp + 1;
    setStack((prev) => prev.slice(1));
    setSp(newAddr);
    setMessage(`POP: Read 0x${popped.val.toString(16).toUpperCase()} from RAM[${popped.address}]. SP incremented to 0x${newAddr.toString(16).toUpperCase()}.`);
  };

  const handleCallSubroutine = () => {
    if (stack.length >= 6) return;
    const returnAddress = 0x08;
    const newAddr = sp - 1;
    const newEntry: StackEntry = {
      address: newAddr,
      val: returnAddress,
      label: 'RET_ADDR (PC=0x08)'
    };
    setStack((prev) => [newEntry, ...prev]);
    setSp(newAddr);
    setMessage(`CALL: Saved Return Address 0x08 to stack. Jumped to Subroutine target!`);
  };

  const handleRet = () => {
    if (stack.length === 0) {
      setMessage('RET Error: No return address on stack!');
      return;
    }
    const popped = stack[0];
    const newAddr = sp + 1;
    setStack((prev) => prev.slice(1));
    setSp(newAddr);
    setMessage(`RET: Popped Return Address 0x${popped.val.toString(16).toUpperCase()} into PC. Resumed caller!`);
  };

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE LIFO STACK &amp; SUBROUTINE CALL LABORATORY
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Visualize the Stack Pointer (SP), Last-In-First-Out memory frames, PUSH/POP operations, and CALL/RET execution.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">
            Stack Pointer SP:{' '}
            <strong className="text-emerald-400 font-bold">0x{sp.toString(16).toUpperCase().padStart(2, '0')}</strong>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Controls */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 font-mono block">
            Stack Micro-Operations
          </span>

          <div className="flex items-center gap-2">
            <label className="text-xs text-slate-400 font-mono">Byte Value (Hex):</label>
            <input
              type="text"
              maxLength={2}
              value={inputValHex}
              onChange={(e) => setInputValHex(e.target.value.replace(/[^0-9a-fA-F]/g, ''))}
              className="w-16 bg-[#0B0F19] border border-[#1E293B] rounded px-2 py-1 text-xs font-mono text-white text-center uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handlePush()}
              className="py-2 px-3 rounded bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold font-mono transition-colors cursor-pointer"
            >
              PUSH 0x{inputValHex.toUpperCase()}
            </button>
            <button
              onClick={handlePop}
              disabled={stack.length === 0}
              className={`py-2 px-3 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                stack.length > 0
                  ? 'bg-purple-600 hover:bg-purple-500 text-white'
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              POP into Register
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1E293B]">
            <button
              onClick={handleCallSubroutine}
              className="py-2 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono transition-colors cursor-pointer"
            >
              CALL Subroutine
            </button>
            <button
              onClick={handleRet}
              disabled={stack.length === 0}
              className={`py-2 px-3 rounded text-xs font-bold font-mono transition-colors cursor-pointer ${
                stack.length > 0
                  ? 'bg-amber-600 hover:bg-amber-500 text-white'
                  : 'bg-slate-800 text-slate-600 cursor-not-allowed'
              }`}
            >
              RET (Return)
            </button>
          </div>

          <div className="text-[11px] font-mono text-slate-300 bg-[#0B0F19] p-2.5 rounded border border-[#1E293B]">
            {message}
          </div>
        </div>

        {/* Visual LIFO Memory Column */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono">
              RAM Stack Region [0xFF Downwards]
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Depth: {stack.length} items</span>
          </div>

          <div className="space-y-1.5 font-mono text-xs">
            {/* Top of Stack Base Marker */}
            <div className="flex items-center justify-between p-2 rounded bg-[#0B0F19] border border-dashed border-slate-700 text-slate-500">
              <span>RAM[0xFF] (Base of Stack)</span>
              <span>{sp === 0xff ? '← SP Points Here (Empty)' : 'Allocated'}</span>
            </div>

            {/* Render Stack Slots */}
            {stack.map((item, idx) => (
              <div
                key={item.address}
                className={`flex items-center justify-between p-2 rounded border transition-all ${
                  idx === 0
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 font-bold'
                    : 'bg-[#161F2E] border-slate-700 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400">RAM[0x{item.address.toString(16).toUpperCase()}]:</span>
                  <span className="text-white font-bold">0x{item.val.toString(16).toUpperCase().padStart(2, '0')}</span>
                  <span className="text-[10px] text-slate-400 font-sans">({item.label})</span>
                </div>
                {idx === 0 && (
                  <span className="text-[10px] text-emerald-400 font-bold">← TOP OF STACK</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
