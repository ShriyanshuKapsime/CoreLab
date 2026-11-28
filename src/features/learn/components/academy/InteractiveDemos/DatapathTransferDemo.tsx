import React, { useState } from 'react';

interface TransferLog {
  id: number;
  rtl: string;
  value: string;
  controlSignals: string[];
}

export const DatapathTransferDemo: React.FC = () => {
  const [sourceReg, setSourceReg] = useState<'PC' | 'R0' | 'R1' | 'ACC' | 'IR' | 'RAM'>('PC');
  const [destReg, setDestReg] = useState<'MAR' | 'MDR' | 'R0' | 'R1' | 'ACC' | 'IR'>('MAR');
  const [regValues, setRegValues] = useState<Record<string, number>>({
    PC: 0x04,
    R0: 0x2a,
    R1: 0x18,
    ACC: 0x42,
    IR: 0x20,
    MAR: 0x00,
    MDR: 0x00,
    RAM: 0x99
  });

  const [busState, setBusState] = useState<{ active: boolean; val: number }>({
    active: false,
    val: 0x00
  });

  const [history, setHistory] = useState<TransferLog[]>([
    {
      id: 1,
      rtl: 'MAR ← PC',
      value: '0x04',
      controlSignals: ['PC_OE', 'MAR_WR']
    }
  ]);

  const handleDriveBus = () => {
    const val = regValues[sourceReg] ?? 0;
    setBusState({ active: true, val });
  };

  const handleLatchDest = () => {
    if (!busState.active) return;
    const val = busState.val;
    setRegValues((prev) => ({ ...prev, [destReg]: val }));
    const hex = '0x' + val.toString(16).toUpperCase().padStart(2, '0');
    const newLog: TransferLog = {
      id: Date.now(),
      rtl: `${destReg} ← ${sourceReg}`,
      value: hex,
      controlSignals: [`${sourceReg}_OE`, `${destReg}_WR`]
    };
    setHistory((prev) => [newLog, ...prev.slice(0, 4)]);
  };

  const handleExecuteFullTransfer = () => {
    const val = regValues[sourceReg] ?? 0;
    setBusState({ active: true, val });
    setRegValues((prev) => ({ ...prev, [destReg]: val }));
    const hex = '0x' + val.toString(16).toUpperCase().padStart(2, '0');
    const newLog: TransferLog = {
      id: Date.now(),
      rtl: `${destReg} ← ${sourceReg}`,
      value: hex,
      controlSignals: [`${sourceReg}_OE`, `${destReg}_WR`]
    };
    setHistory((prev) => [newLog, ...prev.slice(0, 4)]);
  };

  const loadPreset = (src: 'PC' | 'R0' | 'R1' | 'ACC' | 'IR' | 'RAM', dst: 'MAR' | 'MDR' | 'R0' | 'R1' | 'ACC' | 'IR') => {
    setSourceReg(src);
    setDestReg(dst);
  };

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE BUS &amp; REGISTER TRANSFER LABORATORY
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Simulate micro-operation register transfers across the 8-bit central data bus with tri-state gating.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Presets:</span>
          <button
            onClick={() => loadPreset('PC', 'MAR')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            MAR ← PC (Fetch)
          </button>
          <button
            onClick={() => loadPreset('R0', 'MDR')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            MDR ← R0 (Store)
          </button>
          <button
            onClick={() => loadPreset('R1', 'ACC')}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            ACC ← R1 (Move)
          </button>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Source Register Column */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3">
          <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block mb-2 font-mono">
            1. Source Output Device
          </span>
          <div className="space-y-1.5">
            {(['PC', 'R0', 'R1', 'ACC', 'IR', 'RAM'] as const).map((r) => {
              const isSelected = sourceReg === r;
              const val = regValues[r];
              const hex = '0x' + (val ?? 0).toString(16).toUpperCase().padStart(2, '0');
              return (
                <button
                  key={r}
                  onClick={() => setSourceReg(r)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-sky-950/80 border border-sky-500/60 text-sky-200 font-bold'
                      : 'bg-[#161F2E] hover:bg-[#1E293B] text-slate-300'
                  }`}
                >
                  <span className="font-mono">{r}</span>
                  <span className="font-mono text-[11px] text-slate-400">{hex}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Central Bus & Control Signals */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-2 font-mono">
              2. 8-Bit Central Data Bus
            </span>

            {/* Visual Bus Trunk */}
            <div className="bg-[#0B0F19] border border-[#1E293B] rounded-md p-3 text-center my-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest block font-mono mb-1">
                Bus State
              </span>
              <div className="text-xl font-mono font-black text-white">
                {busState.active
                  ? `0x${busState.val.toString(16).toUpperCase().padStart(2, '0')}`
                  : 'HIGH-Z (Float)'}
              </div>
              <div className="text-[10px] font-mono text-emerald-400 mt-1">
                {busState.active
                  ? `0b${busState.val.toString(2).padStart(8, '0')}`
                  : 'No active tri-state buffer'}
              </div>
            </div>

            {/* Active Control Lines */}
            <div className="mt-2 text-xs">
              <span className="text-[10px] text-slate-400 block mb-1">Gating Signals:</span>
              <div className="flex gap-1.5 flex-wrap">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                  busState.active ? 'bg-sky-950 text-sky-300 border border-sky-500/40' : 'bg-slate-800 text-slate-500'
                }`}>
                  {sourceReg}_OE: {busState.active ? 'HIGH' : 'LOW'}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                  {destReg}_WR: READY
                </span>
              </div>
            </div>
          </div>

          {/* Action Trigger Buttons */}
          <div className="space-y-1.5 mt-3 pt-3 border-t border-[#1E293B]">
            <button
              onClick={handleExecuteFullTransfer}
              className="w-full py-2 px-3 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              Transfer: {destReg} ← {sourceReg}
            </button>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={handleDriveBus}
                className="py-1.5 px-2 rounded bg-[#161F2E] hover:bg-[#1E293B] text-sky-300 text-[11px] font-mono border border-sky-500/30 cursor-pointer"
              >
                1. Drive Bus
              </button>
              <button
                onClick={handleLatchDest}
                disabled={!busState.active}
                className={`py-1.5 px-2 rounded text-[11px] font-mono border cursor-pointer ${
                  busState.active
                    ? 'bg-[#161F2E] hover:bg-[#1E293B] text-emerald-300 border-emerald-500/30'
                    : 'bg-slate-800 text-slate-600 border-slate-700 cursor-not-allowed'
                }`}
              >
                2. Latch Dest
              </button>
            </div>
          </div>
        </div>

        {/* Destination Register Column */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3">
          <span className="text-[11px] font-bold text-purple-400 uppercase tracking-wider block mb-2 font-mono">
            3. Destination Latch Device
          </span>
          <div className="space-y-1.5">
            {(['MAR', 'MDR', 'R0', 'R1', 'ACC', 'IR'] as const).map((r) => {
              const isSelected = destReg === r;
              const val = regValues[r];
              const hex = '0x' + (val ?? 0).toString(16).toUpperCase().padStart(2, '0');
              return (
                <button
                  key={r}
                  onClick={() => setDestReg(r)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-purple-950/80 border border-purple-500/60 text-purple-200 font-bold'
                      : 'bg-[#161F2E] hover:bg-[#1E293B] text-slate-300'
                  }`}
                >
                  <span className="font-mono">{r}</span>
                  <span className="font-mono text-[11px] text-slate-400">{hex}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RTL Transfer History Log */}
      <div className="bg-[#0E131F] border border-[#1E293B] rounded-lg p-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono block mb-2">
          RTL Micro-Operation History
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          {history.map((log) => (
            <div key={log.id} className="bg-[#111827] border border-[#1F2937] rounded p-2 text-xs font-mono">
              <div className="flex items-center justify-between text-white font-bold mb-1">
                <span>{log.rtl}</span>
                <span className="text-emerald-400">{log.value}</span>
              </div>
              <div className="text-[10px] text-slate-500 flex gap-1">
                {log.controlSignals.map((cs) => (
                  <span key={cs} className="bg-slate-800 px-1 rounded text-slate-400">
                    {cs}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
