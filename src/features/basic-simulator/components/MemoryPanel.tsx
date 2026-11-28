import React, { useState } from 'react';
import { useSimulatorStore } from '../../../store/simulatorStore';
import { 
  Database, 
  Search, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Table, 
  LayoutGrid, 
  Zap
} from 'lucide-react';

export const MemoryPanel: React.FC = () => {
  const { 
    snapshot, 
    inspectedSnapshot, 
    highlightedMemoryAddr, 
    lastMemoryAccess,
    setSelectedComponent,
    setMemoryValue
  } = useSimulatorStore();

  const [displayLayout, setDisplayLayout] = useState<'matrix' | 'cards'>('matrix');
  const [viewMode, setViewMode] = useState<'hex' | 'dec'>('hex');
  const [filterNonZero, setFilterNonZero] = useState(false);
  const [searchAddr, setSearchAddr] = useState('');

  // Interactive write toolbar state
  const [inputAddr, setInputAddr] = useState('0x30');
  const [inputVal, setInputVal] = useState('42');

  const displaySnapshot = inspectedSnapshot || snapshot;
  const memory = displaySnapshot.memory;
  const currentMAR = displaySnapshot.registers.MAR;
  const currentMDR = displaySnapshot.registers.MDR;

  // Determine memory cycle hardware control signals
  const isMemActive = snapshot.activeComponents.includes('RAM') || snapshot.activeComponents.includes('MAR');

  const allAddresses = Array.from({ length: 256 }, (_, i) => i);

  const filteredAddresses = allAddresses.filter((addr) => {
    if (filterNonZero && memory[addr] === 0) return false;
    if (searchAddr.trim()) {
      const cleanSearch = searchAddr.trim().toLowerCase().replace(/^0x/, '');
      const parsed = parseInt(cleanSearch, 16);
      if (!isNaN(parsed)) {
        return addr === parsed;
      }
    }
    return true;
  });

  const parseNumberInput = (str: string): number | null => {
    const trimmed = str.trim();
    if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
      const val = parseInt(trimmed.slice(2), 16);
      return isNaN(val) ? null : val;
    }
    const val = parseInt(trimmed, 10);
    return isNaN(val) ? null : val;
  };

  const handleWriteByte = () => {
    const addr = parseNumberInput(inputAddr);
    const val = parseNumberInput(inputVal);
    if (addr !== null && val !== null) {
      setMemoryValue(addr, val);
    }
  };

  const handleCellClick = (addr: number, val: number) => {
    setSelectedComponent('RAM');
    setInputAddr('0x' + addr.toString(16).padStart(2, '0').toUpperCase());
    setInputVal(val.toString());
  };

  // For Hex Matrix view (16 rows of 16 bytes: 0x00 to 0xF0)
  const rows = Array.from({ length: 16 }, (_, r) => r * 16);

  return (
    <div className="bg-[#1F2937] text-[#F9FAFB] rounded-xl flex flex-col h-full space-y-2">
      {/* Header with Search and Mode Toggles */}
      <div className="flex flex-wrap items-center justify-between pb-2 border-b border-[#374151] gap-2 shrink-0">
        <div>
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[#34D399]" />
            <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
              Data RAM (256 Bytes)
            </h3>
            <span className="text-[10px] font-mono bg-[#064E3B] text-[#34D399] px-1.5 py-0.2 rounded border border-emerald-500/40">
              IC 6116 SRAM
            </span>
          </div>
          <span className="text-[10px] text-[#9CA3AF]">Harvard Architecture • Separate from Program ROM</span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Matrix / Cards Layout Switcher */}
          <div className="inline-flex rounded-md bg-[#111827] p-0.5 border border-[#374151] text-[10px]">
            <button
              onClick={() => setDisplayLayout('matrix')}
              title="Hex Dump Matrix View"
              className={`px-1.5 py-0.5 rounded font-semibold flex items-center gap-1 ${
                displayLayout === 'matrix' ? 'bg-slate-700 text-white shadow-xs' : 'text-[#9CA3AF]'
              }`}
            >
              <Table className="w-3 h-3" />
              <span>Dump</span>
            </button>
            <button
              onClick={() => setDisplayLayout('cards')}
              title="Interactive Card Grid View"
              className={`px-1.5 py-0.5 rounded font-semibold flex items-center gap-1 ${
                displayLayout === 'cards' ? 'bg-slate-700 text-white shadow-xs' : 'text-[#9CA3AF]'
              }`}
            >
              <LayoutGrid className="w-3 h-3" />
              <span>Grid</span>
            </button>
          </div>

          {/* Hex / Dec Mode */}
          <div className="inline-flex rounded-md bg-[#111827] p-0.5 border border-[#374151] text-[10px]">
            <button
              onClick={() => setViewMode('hex')}
              className={`px-1.5 py-0.5 rounded font-semibold ${
                viewMode === 'hex' ? 'bg-slate-700 text-white shadow-xs' : 'text-[#9CA3AF]'
              }`}
            >
              HEX
            </button>
            <button
              onClick={() => setViewMode('dec')}
              className={`px-1.5 py-0.5 rounded font-semibold ${
                viewMode === 'dec' ? 'bg-slate-700 text-white shadow-xs' : 'text-[#9CA3AF]'
              }`}
            >
              DEC
            </button>
          </div>

          {/* Filter Non-Zero */}
          <button
            onClick={() => setFilterNonZero(!filterNonZero)}
            className={`text-[10px] font-semibold px-2 py-0.5 rounded border transition-colors ${
              filterNonZero
                ? 'bg-slate-700 text-white border-slate-600'
                : 'bg-[#2A3441] text-[#9CA3AF] border-[#374151] hover:bg-[#344252]'
            }`}
          >
            {filterNonZero ? 'Non-Zero' : 'All 256B'}
          </button>
        </div>
      </div>

      {/* Hardware Bus & Controls Strip */}
      <div className="bg-[#111827] border border-[#374151] rounded-lg p-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-semibold text-slate-300">
            <Zap className={`w-3 h-3 ${isMemActive ? 'text-amber-400 fill-amber-400' : 'text-slate-500'}`} />
            ADDR: <span className="text-amber-400 font-bold">0x{currentMAR.toString(16).padStart(2, '0').toUpperCase()}</span>
          </span>
          <span className="text-slate-600">|</span>
          <span className="font-semibold text-slate-300">
            DATA: <span className="text-emerald-400 font-bold">0x{currentMDR.toString(16).padStart(2, '0').toUpperCase()}</span>
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400 font-semibold">CS:{isMemActive ? 'ACT' : 'HI'}</span>
        </div>

        {/* Quick Direct Edit Form */}
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] text-slate-400">Edit:</span>
          <input
            type="text"
            value={inputAddr}
            onChange={(e) => setInputAddr(e.target.value)}
            placeholder="0x30"
            className="w-14 px-1.5 py-0.5 text-[10px] font-mono bg-[#1E293B] border border-slate-600 rounded text-slate-100 focus:outline-none"
          />
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="42"
            className="w-10 px-1.5 py-0.5 text-[10px] font-mono bg-[#1E293B] border border-slate-600 rounded text-slate-100 focus:outline-none"
          />
          <button
            onClick={handleWriteByte}
            className="px-2 py-0.5 bg-slate-700 hover:bg-slate-600 text-white text-[10px] font-semibold rounded border border-slate-600 cursor-pointer"
          >
            Set
          </button>
        </div>
      </div>

      {/* Address Search & Quick Jump Legend */}
      <div className="py-1 px-1 flex flex-wrap items-center justify-between gap-2 border-b border-[#374151]/50 text-[11px]">
        <div className="flex items-center gap-1.5">
          <div className="relative max-w-[130px]">
            <Search className="w-3 h-3 absolute left-2 top-2 text-[#6B7280]" />
            <input
              type="text"
              placeholder="Search (0x20)"
              value={searchAddr}
              onChange={(e) => setSearchAddr(e.target.value)}
              className="w-full pl-6 pr-2 py-0.5 text-[10px] bg-[#111827] border border-[#374151] rounded text-[#F9FAFB] focus:outline-none focus:border-[#34D399] font-mono"
            />
          </div>

          {/* Quick Jump Buttons */}
          <div className="flex items-center gap-1 text-[9px] font-mono">
            <span className="text-[#6B7280]">Jump:</span>
            <button
              onClick={() => setSearchAddr('0x00')}
              className="px-1 py-0.2 rounded bg-[#2A3441] hover:bg-[#374151] text-[#9CA3AF]"
            >
              0x00
            </button>
            <button
              onClick={() => setSearchAddr('0x20')}
              className="px-1 py-0.2 rounded bg-[#2A3441] hover:bg-[#374151] text-[#9CA3AF]"
            >
              0x20
            </button>
            <button
              onClick={() => setSearchAddr('0x30')}
              className="px-1 py-0.2 rounded bg-[#2A3441] hover:bg-[#374151] text-[#9CA3AF]"
            >
              0x30
            </button>
            <button
              onClick={() => setSearchAddr('')}
              className="px-1 py-0.2 rounded bg-[#2A3441] hover:bg-[#374151] text-[#6B7280]"
            >
              Clear
            </button>
          </div>
        </div>

        {lastMemoryAccess && (
          <div className="flex items-center gap-1 text-[10px]">
            {lastMemoryAccess.type === 'WRITE' ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/40">
                <ArrowDownCircle className="w-3 h-3" />
                Write: [0x{lastMemoryAccess.address.toString(16).padStart(2, '0').toUpperCase()}] = {lastMemoryAccess.value}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-[#34D399] bg-[#064E3B] px-1.5 py-0.5 rounded border border-emerald-500/40">
                <ArrowUpCircle className="w-3 h-3" />
                Read: [0x{lastMemoryAccess.address.toString(16).padStart(2, '0').toUpperCase()}] = {lastMemoryAccess.value}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Content View 1: Hex Dump Matrix View */}
      {displayLayout === 'matrix' ? (
        <div className="flex-1 overflow-x-auto overflow-y-auto mt-1 max-h-[340px] font-mono text-[11px] select-none pr-1">
          <table className="min-w-[540px] w-full border-collapse">
            <thead>
              <tr className="text-[#6B7280] border-b border-[#374151] text-[10px]">
                <th className="py-1 px-1.5 text-left font-bold text-[#9CA3AF]">Offset</th>
                {Array.from({ length: 16 }, (_, i) => (
                  <th key={i} className="py-1 px-1 text-center font-semibold">
                    +{i.toString(16).toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((baseAddr) => (
                <tr key={baseAddr} className="hover:bg-[#2A3441]/40 border-b border-[#374151]/40">
                  <td className="py-1 px-1.5 text-[#9CA3AF] font-bold text-[10px] bg-[#18202F]">
                    0x{baseAddr.toString(16).padStart(2, '0').toUpperCase()}:
                  </td>
                  {Array.from({ length: 16 }, (_, col) => {
                    const addr = baseAddr + col;
                    const val = memory[addr] ?? 0;
                    const isMAR = addr === currentMAR;
                    const isRecentAccess = lastMemoryAccess && lastMemoryAccess.address === addr;
                    const isRecentWrite = isRecentAccess && lastMemoryAccess?.type === 'WRITE';
                    const isRecentRead = isRecentAccess && lastMemoryAccess?.type === 'READ';
                    const isHighlighted = highlightedMemoryAddr === addr;
                    const hasData = val !== 0;

                    const displayVal = viewMode === 'hex'
                      ? val.toString(16).padStart(2, '0').toUpperCase()
                      : val.toString().padStart(3, ' ');

                    return (
                      <td
                        key={addr}
                        onClick={() => handleCellClick(addr, val)}
                        title={`Address: 0x${addr.toString(16).padStart(2, '0').toUpperCase()} (${addr})\nValue: ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()})\nClick to edit byte`}
                        className={`py-1 px-1 text-center cursor-pointer transition-all rounded-xs ${
                          isRecentWrite
                            ? 'bg-amber-950 text-amber-200 font-bold ring-1 ring-amber-400'
                            : isRecentRead
                            ? 'bg-[#064E3B] text-[#34D399] font-bold ring-1 ring-emerald-400'
                            : isMAR
                            ? 'bg-[#1E3A8A]/70 text-[#93C5FD] font-bold ring-1 ring-blue-400'
                            : isHighlighted
                            ? 'bg-[#3A4553] text-[#F9FAFB] font-semibold ring-1 ring-[#34D399]'
                            : hasData
                            ? 'bg-[#064E3B]/40 text-[#34D399] font-bold border border-emerald-500/20'
                            : 'text-[#6B7280] hover:text-[#F9FAFB] hover:bg-[#324050]'
                        }`}
                      >
                        {displayVal}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Content View 2: Interactive Grid of Cards */
        <div className="flex-1 overflow-y-auto mt-2 pr-1 space-y-1 max-h-[340px]">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
            {filteredAddresses.map((addr) => {
              const val = memory[addr] ?? 0;
              const isMAR = addr === currentMAR;
              const isRecentAccess = lastMemoryAccess && lastMemoryAccess.address === addr;
              const isRecentWrite = isRecentAccess && lastMemoryAccess?.type === 'WRITE';
              const isRecentRead = isRecentAccess && lastMemoryAccess?.type === 'READ';
              const isTarget = highlightedMemoryAddr === addr;
              const hasData = val !== 0;

              const hexAddr = '0x' + addr.toString(16).padStart(2, '0').toUpperCase();
              const displayVal = viewMode === 'hex'
                ? '0x' + val.toString(16).padStart(2, '0').toUpperCase()
                : val.toString();

              return (
                <div
                  key={addr}
                  onClick={() => handleCellClick(addr, val)}
                  title={`Data RAM Address: ${hexAddr} (${addr})\nValue: ${val} (0x${val.toString(16).padStart(2, '0').toUpperCase()})\nClick to edit byte`}
                  className={`p-1 rounded-lg border text-center transition-all cursor-pointer ${
                    isRecentWrite
                      ? 'bg-amber-950/80 border-amber-400 ring-2 ring-amber-400/50 text-amber-200'
                      : isRecentRead
                      ? 'bg-[#064E3B] border-emerald-400 ring-2 ring-emerald-400/50 text-[#34D399]'
                      : isTarget
                      ? 'bg-[#3A4553] border-[#34D399] ring-1 ring-[#34D399] text-[#F9FAFB]'
                      : isMAR
                      ? 'bg-[#1E3A8A]/70 border-blue-400 ring-1 ring-blue-400 text-[#93C5FD]'
                      : hasData
                      ? 'bg-[#064E3B]/40 border-emerald-500/30 text-[#34D399]'
                      : 'bg-[#18202F] border-[#374151]/80 text-[#6B7280] hover:text-[#F9FAFB] hover:border-[#4B5563]'
                  }`}
                >
                  <div className="text-[8px] font-mono text-[#9CA3AF] truncate">{hexAddr}</div>
                  <div className={`text-[11px] font-mono font-bold mt-0.5 ${
                    hasData ? 'text-[#34D399]' : 'text-[#6B7280]'
                  }`}>
                    {displayVal}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Legend */}
      <div className="pt-2 border-t border-[#374151] mt-2 flex items-center justify-between text-[10px] text-[#9CA3AF] shrink-0">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#34D399]"></span> Stored Data
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-400"></span> Active MAR
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span> Write
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-teal-400"></span> Read
          </span>
        </div>
        <span className="font-mono font-bold text-[#D1D5DB]">MAR: 0x{currentMAR.toString(16).padStart(2, '0').toUpperCase()}</span>
      </div>
    </div>
  );
};
