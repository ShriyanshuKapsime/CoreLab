import React from 'react';
import type { RegisterName } from '../../../cpu/types/cpu.types';
import { useSimulatorStore } from '../../../store/simulatorStore';

export const RegisterPanel: React.FC = () => {
  const { 
    snapshot, 
    lastResult, 
    inspectedSnapshot, 
    setSelectedComponent 
  } = useSimulatorStore();

  const displaySnapshot = inspectedSnapshot || snapshot;
  const { registers, flags } = displaySnapshot;

  const changedRegisters = new Set<string>();
  if (lastResult && !inspectedSnapshot) {
    const prev = lastResult.previousState.registers;
    for (const key of Object.keys(registers) as RegisterName[]) {
      if (registers[key] !== prev[key]) {
        changedRegisters.add(key);
      }
    }
  }

  const registerList: { name: RegisterName; label: string; desc: string }[] = [
    { name: 'PC', label: 'Program Counter', desc: 'Points to next instruction address' },
    { name: 'IR', label: 'Instruction Reg.', desc: 'Holds fetched machine instruction byte' },
    { name: 'ACC', label: 'Accumulator', desc: 'Working arithmetic & logic register' },
    { name: 'R0', label: 'Register R0', desc: '8-bit general purpose register' },
    { name: 'R1', label: 'Register R1', desc: '8-bit general purpose register' },
    { name: 'R2', label: 'Register R2', desc: '8-bit general purpose register' },
    { name: 'R3', label: 'Register R3', desc: '8-bit general purpose register' },
    { name: 'MAR', label: 'Mem. Address Reg.', desc: 'Holds address directed to Data RAM' },
    { name: 'MDR', label: 'Mem. Data Reg.', desc: 'Buffers data to/from Data RAM' },
  ];

  return (
    <div className="bg-[#1F2937] text-[#F9FAFB] rounded-xl flex flex-col h-full">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#374151] mb-2.5">
        <div>
          <h3 className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
            Registers & Status Flags
          </h3>
          <span className="text-[10px] text-[#9CA3AF]">Click any card to inspect in detail</span>
        </div>

        {/* Status Flags with click-to-inspect & Jewel LED style */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelectedComponent('FLAG_Z')}
            title="Zero Flag (Z): Set if ALU result is 0x00"
            className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
              flags.zero 
                ? 'bg-[#064E3B] text-[#34D399] border-emerald-500/50 ring-1 ring-emerald-500/40' 
                : 'bg-[#111827] text-[#6B7280] border-[#374151] hover:bg-[#2A3441]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${flags.zero ? 'bg-[#34D399] shadow-xs' : 'bg-[#4B5563]'}`} />
            Z: {flags.zero ? '1' : '0'}
          </button>

          <button
            onClick={() => setSelectedComponent('FLAG_C')}
            title="Carry Flag (C): Set on unsigned overflow or borrow"
            className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
              flags.carry 
                ? 'bg-amber-950 text-amber-300 border-amber-500/50 ring-1 ring-amber-500/40' 
                : 'bg-[#111827] text-[#6B7280] border-[#374151] hover:bg-[#2A3441]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${flags.carry ? 'bg-amber-400 shadow-xs' : 'bg-[#4B5563]'}`} />
            C: {flags.carry ? '1' : '0'}
          </button>

          <button
            onClick={() => setSelectedComponent('FLAG_N')}
            title="Negative Flag (N): Set if MSB (bit 7) is 1"
            className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
              flags.negative 
                ? 'bg-red-950 text-red-300 border-red-500/50 ring-1 ring-red-500/40' 
                : 'bg-[#111827] text-[#6B7280] border-[#374151] hover:bg-[#2A3441]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${flags.negative ? 'bg-red-400 shadow-xs' : 'bg-[#4B5563]'}`} />
            N: {flags.negative ? '1' : '0'}
          </button>

          <button
            onClick={() => setSelectedComponent('FLAG_V')}
            title="Overflow Flag (V): Set on signed two's complement overflow"
            className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
              flags.overflow 
                ? 'bg-indigo-950 text-indigo-300 border-indigo-500/50 ring-1 ring-indigo-500/40' 
                : 'bg-[#111827] text-[#6B7280] border-[#374151] hover:bg-[#2A3441]'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${flags.overflow ? 'bg-indigo-400 shadow-xs' : 'bg-[#4B5563]'}`} />
            V: {flags.overflow ? '1' : '0'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 overflow-y-auto max-h-[460px] pr-1">
        {registerList.map((reg) => {
          const val = registers[reg.name];
          const isChanged = changedRegisters.has(reg.name);
          const hex = '0x' + val.toString(16).padStart(2, '0').toUpperCase();
          const signedVal = val > 127 ? val - 256 : val;

          // 8-bit binary array (b7 down to b0)
          const bits = Array.from({ length: 8 }, (_, i) => Boolean((val >> (7 - i)) & 1));

          return (
            <div
              key={reg.name}
              onClick={() => setSelectedComponent(reg.name)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer flex flex-col justify-between ${
                isChanged
                  ? 'bg-[#064E3B]/30 border-emerald-500/60 shadow-xs ring-1 ring-emerald-500/40'
                  : 'bg-[#263342] border-[#3A4553] hover:border-[#4B5563]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#F9FAFB] font-mono">{reg.name}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                    isChanged ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40' : 'bg-[#111827] text-[#D1D5DB] border border-[#374151]'
                  }`}>
                    {hex}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-1">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-bold font-mono text-[#F9FAFB]">{val}</span>
                    {val > 127 && (
                      <span className="text-[10px] font-mono text-red-400 font-medium">
                        ({signedVal})
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-[#6B7280] font-mono">dec</span>
                </div>
              </div>

              {/* 8-bit Binary Flip-Flop LED Bitstrip */}
              <div className="mt-2 pt-2 border-t border-[#374151]">
                <div className="flex items-center justify-between gap-0.5">
                  {bits.map((bit, bitIdx) => (
                    <div
                      key={bitIdx}
                      title={`Bit ${7 - bitIdx}: ${bit ? '1 (HIGH)' : '0 (LOW)'}`}
                      className={`flex-1 h-3.5 rounded-xs flex items-center justify-center text-[7px] font-mono font-bold transition-all ${
                        bit
                          ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40'
                          : 'bg-[#111827] text-[#4B5563]'
                      }`}
                    >
                      {bit ? '1' : '0'}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-[7px] text-[#6B7280] font-mono mt-0.5 px-0.5">
                  <span>b7</span>
                  <span>b0</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
