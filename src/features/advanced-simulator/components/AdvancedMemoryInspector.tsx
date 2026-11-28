import React, { useState, useMemo } from 'react';
import { 
  Database, 
  Search, 
  Trash2, 
  Check, 
  Edit2, 
  ArrowRight
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';

export const AdvancedMemoryInspector: React.FC = () => {
  const { 
    snapshot, 
    setMemoryValue, 
    clearMemory, 
    lastMemoryAccess, 
  } = useAdvancedSimulatorStore();

  const { memory, registers } = snapshot;

  const [format, setFormat] = useState<'HEX' | 'DEC' | 'BIN'>('HEX');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingAddr, setEditingAddr] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  // Handle cell click for editing
  const handleStartEdit = (addr: number, currentVal: number) => {
    setEditingAddr(addr);
    setEditValue(currentVal.toString(format === 'HEX' ? 16 : 10));
  };

  const handleCommitEdit = (addr: number) => {
    let parsed: number;
    const trimmed = editValue.trim();
    if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
      parsed = parseInt(trimmed, 16);
    } else if (trimmed.startsWith('0b') || trimmed.startsWith('0B')) {
      parsed = parseInt(trimmed.substring(2), 2);
    } else {
      parsed = parseInt(trimmed, 10);
    }

    if (!isNaN(parsed)) {
      setMemoryValue(addr, parsed & 0xff);
    }
    setEditingAddr(null);
  };

  // Format cell value
  const formatCell = (val: number) => {
    const clamped = (val >>> 0) & 0xff;
    switch (format) {
      case 'DEC':
        return clamped.toString(10);
      case 'BIN':
        return clamped.toString(2).padStart(8, '0');
      case 'HEX':
      default:
        return `0x${clamped.toString(16).padStart(2, '0').toUpperCase()}`;
    }
  };

  // Filter addresses based on search query
  const filteredAddresses = useMemo(() => {
    const indices: number[] = [];
    const query = searchQuery.trim().toLowerCase();

    for (let i = 0; i < 256; i++) {
      if (!query) {
        indices.push(i);
        continue;
      }

      const hexStr = `0x${i.toString(16).padStart(2, '0').toLowerCase()}`;
      const decStr = i.toString(10);
      const valHex = `0x${(memory[i] || 0).toString(16).padStart(2, '0').toLowerCase()}`;
      const valDec = (memory[i] || 0).toString(10);

      if (
        hexStr.includes(query) ||
        decStr.includes(query) ||
        valHex.includes(query) ||
        valDec.includes(query)
      ) {
        indices.push(i);
      }
    }
    return indices;
  }, [searchQuery, memory]);

  const activeMAR = registers.MAR;

  return (
    <div className="space-y-3">
      {/* Top Header & Search Controls */}
      <div className="flex flex-wrap items-center justify-between bg-[#1B2431] px-3 py-2 rounded-xl border border-[#374151] gap-2">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[#34D399]" />
          <div>
            <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">Data RAM (256 Bytes)</span>
            <span className="ml-2 text-[10px] text-[#9CA3AF]">Harvard Dedicated Data Space</span>
          </div>
        </div>

        {/* Format Selector & Memory Actions */}
        <div className="flex items-center gap-2">
          {/* Format Toggle */}
          <div className="flex items-center bg-[#263342] p-0.5 rounded-lg border border-[#3A4553]">
            {(['HEX', 'DEC', 'BIN'] as const).map((fmt) => (
              <button
                key={fmt}
                onClick={() => setFormat(fmt)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                  format === fmt
                    ? 'bg-[#064E3B] text-[#34D399] shadow-sm'
                    : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>

          {/* Clear Memory */}
          <button
            onClick={() => {
              if (window.confirm('Clear all 256 bytes in Data RAM to 0x00?')) {
                clearMemory();
              }
            }}
            className="flex items-center gap-1 px-2 py-1 text-[10px] font-semibold text-rose-300 hover:text-rose-100 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 rounded-lg transition-colors cursor-pointer"
            title="Clear all memory to 0x00"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Search Input & Info Bar */}
      <div className="flex items-center justify-between gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search address (e.g. 0x10, 50) or value..."
            className="w-full bg-[#1F2937] text-white text-xs font-mono pl-8 pr-3 py-1.5 rounded-xl border border-[#374151] focus:outline-none focus:border-[#34D399] placeholder-[#6B7280]"
          />
        </div>

        {/* Active Access Pill */}
        {lastMemoryAccess && (
          <div className={`px-2.5 py-1 rounded-xl border text-[11px] font-mono flex items-center gap-1.5 shrink-0 ${
            lastMemoryAccess.type === 'WRITE'
              ? 'bg-rose-950/60 border-rose-700 text-rose-300'
              : 'bg-emerald-950/60 border-emerald-700 text-[#34D399]'
          }`}>
            <span className="font-bold">{lastMemoryAccess.type}:</span>
            <span>RAM[0x{lastMemoryAccess.address.toString(16).padStart(2, '0').toUpperCase()}]</span>
            <ArrowRight className="w-3 h-3" />
            <span className="font-bold">{lastMemoryAccess.value}</span>
          </div>
        )}
      </div>

      {/* 256-Byte Memory Grid */}
      <div className="max-h-[360px] overflow-y-auto rounded-xl border border-[#374151] bg-[#111827] p-2">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono text-xs">
          {filteredAddresses.map((addr) => {
            const val = memory[addr] || 0;
            const isEditing = editingAddr === addr;
            const isMAR = activeMAR === addr;
            const isLastAccess = lastMemoryAccess?.address === addr;
            const hasData = val !== 0;

            let borderStyle = 'border-[#263342]';
            let bgStyle = 'bg-[#1F2937]/80';
            let textStyle = 'text-[#9CA3AF]';

            if (isLastAccess) {
              borderStyle = lastMemoryAccess.type === 'WRITE' ? 'border-rose-500 shadow-md ring-1 ring-rose-400' : 'border-emerald-500 ring-1 ring-emerald-400';
              bgStyle = lastMemoryAccess.type === 'WRITE' ? 'bg-rose-950/80' : 'bg-emerald-950/80';
              textStyle = 'text-white font-bold';
            } else if (isMAR) {
              borderStyle = 'border-amber-400 ring-1 ring-amber-400';
              bgStyle = 'bg-amber-950/60';
              textStyle = 'text-amber-200 font-bold';
            } else if (hasData) {
              borderStyle = 'border-emerald-600/40';
              bgStyle = 'bg-[#182622]';
              textStyle = 'text-[#34D399] font-medium';
            }

            return (
              <div
                key={addr}
                onClick={() => !isEditing && handleStartEdit(addr, val)}
                className={`relative p-2 rounded-lg border flex flex-col justify-between transition-all cursor-pointer hover:border-[#38BDF8] group ${borderStyle} ${bgStyle}`}
                title={`Address 0x${addr.toString(16).padStart(2, '0').toUpperCase()} (${addr} dec). Click to edit.`}
              >
                {/* Address Header */}
                <div className="flex items-center justify-between text-[10px] text-[#6B7280]">
                  <span>0x{addr.toString(16).padStart(2, '0').toUpperCase()}</span>
                  <Edit2 className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-[#38BDF8] transition-opacity" />
                </div>

                {/* Value / Input */}
                {isEditing ? (
                  <div className="flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCommitEdit(addr);
                        if (e.key === 'Escape') setEditingAddr(null);
                      }}
                      autoFocus
                      className="w-full bg-[#111827] text-white text-[11px] font-mono px-1 py-0.5 rounded border border-[#34D399] focus:outline-none"
                    />
                    <button
                      onClick={() => handleCommitEdit(addr)}
                      className="p-1 bg-[#064E3B] text-[#34D399] rounded hover:bg-emerald-800"
                    >
                      <Check className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ) : (
                  <div className={`mt-1 font-bold text-center truncate ${textStyle}`}>
                    {formatCell(val)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredAddresses.length === 0 && (
          <div className="py-8 text-center text-xs text-[#6B7280]">
            No memory addresses matching &quot;{searchQuery}&quot;
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-[10px] text-[#6B7280] px-1">
        <span>Showing {filteredAddresses.length} of 256 bytes</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Active MAR
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#34D399] inline-block" /> Non-Zero Data
          </span>
        </div>
      </div>
    </div>
  );
};
