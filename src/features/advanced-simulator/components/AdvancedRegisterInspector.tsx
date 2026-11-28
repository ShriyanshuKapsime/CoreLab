import React, { useState } from 'react';
import { 
  Edit3, 
  Check, 
  Cpu, 
  Flag
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import type { RegisterName } from '../../../cpu/types/cpu.types';

export const AdvancedRegisterInspector: React.FC = () => {
  const { snapshot, setRegisterValue } = useAdvancedSimulatorStore();
  const { registers, flags } = snapshot;

  const [format, setFormat] = useState<'DEC' | 'HEX' | 'BIN'>('HEX');
  const [editingReg, setEditingReg] = useState<RegisterName | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const formatValue = (val: number, fmt: 'DEC' | 'HEX' | 'BIN') => {
    const clamped = (val >>> 0) & 0xff;
    switch (fmt) {
      case 'HEX':
        return `0x${clamped.toString(16).padStart(2, '0').toUpperCase()}`;
      case 'BIN':
        return `0b${clamped.toString(2).padStart(8, '0')}`;
      case 'DEC':
      default:
        return clamped.toString(10);
    }
  };

  const handleStartEdit = (reg: RegisterName, currentVal: number) => {
    setEditingReg(reg);
    setEditValue(currentVal.toString(10));
  };

  const handleCommitEdit = (reg: RegisterName) => {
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
      setRegisterValue(reg, parsed & 0xff);
    }
    setEditingReg(null);
  };

  const registerGroups = [
    {
      group: 'General-Purpose Registers',
      regs: ['R0', 'R1', 'R2', 'R3', 'ACC'] as RegisterName[],
      editable: true,
      desc: 'Used for computation, temporary operands, and arithmetic accumulators.',
    },
    {
      group: 'Instruction Sequencing & Memory Bus',
      regs: ['PC', 'IR', 'MAR', 'MDR'] as RegisterName[],
      editable: false,
      desc: 'Internal control registers updated automatically by hardware micro-sequencer.',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Format Toggle Bar */}
      <div className="flex items-center justify-between bg-[#1B2431] px-3 py-2 rounded-xl border border-[#374151]">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#34D399]" />
          <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">Register File (8-Bit)</span>
        </div>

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
      </div>

      {/* Register Cards Grid */}
      {registerGroups.map((group) => (
        <div key={group.group} className="space-y-2">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
            <span className="font-semibold text-[#CBD5E1]">{group.group}</span>
            <span className="text-[10px] text-[#6B7280]">{group.editable ? 'Click pencil to edit' : 'Hardware Locked'}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {group.regs.map((reg) => {
              const val = registers[reg];
              const isEditing = editingReg === reg;

              return (
                <div
                  key={reg}
                  className={`relative p-2.5 rounded-xl border transition-all ${
                    reg === 'ACC'
                      ? 'bg-[#182622] border-emerald-600/40 shadow-sm'
                      : 'bg-[#1F2937] border-[#374151]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`font-mono text-xs font-bold ${reg === 'ACC' ? 'text-[#34D399]' : 'text-[#9CA3AF]'}`}>
                      {reg}
                    </span>

                    {group.editable && (
                      <button
                        onClick={() => handleStartEdit(reg, val)}
                        className="text-[#6B7280] hover:text-[#34D399] transition-colors p-0.5 cursor-pointer"
                        title={`Edit ${reg} initial value`}
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="flex items-center gap-1 mt-1">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitEdit(reg);
                          if (e.key === 'Escape') setEditingReg(null);
                        }}
                        autoFocus
                        className="w-full bg-[#111827] text-white text-xs font-mono px-1.5 py-0.5 rounded border border-[#34D399] focus:outline-none"
                      />
                      <button
                        onClick={() => handleCommitEdit(reg)}
                        className="p-1 bg-[#064E3B] text-[#34D399] rounded hover:bg-emerald-800"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="font-mono text-sm font-bold text-[#F9FAFB] tracking-tight">
                        {formatValue(val, format)}
                      </div>
                      <div className="text-[10px] text-[#6B7280] font-mono mt-0.5">
                        {format !== 'DEC' && <span>{val} dec</span>}
                        {format === 'DEC' && <span>0x{val.toString(16).padStart(2, '0').toUpperCase()}</span>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Status Flags Register Deep-Dive (Z, C, N, V) */}
      <div className="space-y-2 pt-2 border-t border-[#374151]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
              Status Flags Register (CCR)
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#9CA3AF]">
            Flags: [Z={flags.zero ? 1 : 0} C={flags.carry ? 1 : 0} N={flags.negative ? 1 : 0} V={flags.overflow ? 1 : 0}]
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Zero Flag */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            flags.zero
              ? 'bg-[#064E3B]/40 border-emerald-500/60 shadow-sm'
              : 'bg-[#1F2937] border-[#374151] opacity-75'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs font-mono text-[#F9FAFB]">ZERO (Z)</span>
              <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] ${
                flags.zero ? 'bg-[#064E3B] text-[#34D399]' : 'bg-[#263342] text-[#6B7280]'
              }`}>
                {flags.zero ? '1 (SET)' : '0 (CLEAR)'}
              </span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] mt-1 leading-tight">
              Asserted when ALU result === 0x00. Drives JZ / JNZ branches.
            </p>
          </div>

          {/* Carry Flag */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            flags.carry
              ? 'bg-amber-950/40 border-amber-500/60 shadow-sm'
              : 'bg-[#1F2937] border-[#374151] opacity-75'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs font-mono text-[#F9FAFB]">CARRY (C)</span>
              <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] ${
                flags.carry ? 'bg-amber-900 text-amber-300' : 'bg-[#263342] text-[#6B7280]'
              }`}>
                {flags.carry ? '1 (SET)' : '0 (CLEAR)'}
              </span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] mt-1 leading-tight">
              Unsigned overflow (&gt;255) during ADD or borrow during SUB.
            </p>
          </div>

          {/* Negative Flag */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            flags.negative
              ? 'bg-sky-950/40 border-sky-500/60 shadow-sm'
              : 'bg-[#1F2937] border-[#374151] opacity-75'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs font-mono text-[#F9FAFB]">NEGATIVE (N)</span>
              <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] ${
                flags.negative ? 'bg-sky-900 text-sky-300' : 'bg-[#263342] text-[#6B7280]'
              }`}>
                {flags.negative ? '1 (SET)' : '0 (CLEAR)'}
              </span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] mt-1 leading-tight">
              Asserted when bit 7 (sign bit) is 1, indicating negative signed byte.
            </p>
          </div>

          {/* Overflow Flag */}
          <div className={`p-2.5 rounded-xl border transition-all ${
            flags.overflow
              ? 'bg-rose-950/40 border-rose-500/60 shadow-sm'
              : 'bg-[#1F2937] border-[#374151] opacity-75'
          }`}>
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs font-mono text-[#F9FAFB]">OVERFLOW (V)</span>
              <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] ${
                flags.overflow ? 'bg-rose-900 text-rose-300' : 'bg-[#263342] text-[#6B7280]'
              }`}>
                {flags.overflow ? '1 (SET)' : '0 (CLEAR)'}
              </span>
            </div>
            <p className="text-[10px] text-[#9CA3AF] mt-1 leading-tight">
              Two's complement signed range overflow (&lt;-128 or &gt;127).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
