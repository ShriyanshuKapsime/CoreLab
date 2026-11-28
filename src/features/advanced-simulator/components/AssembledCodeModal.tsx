import React, { useState } from 'react';
import { 
  Binary, 
  Copy, 
  Check, 
  X
} from 'lucide-react';
import { generateProgramMachineCode } from '../../../cpu/instructions/machineCode';
import type { MachineCodeRepresentation } from '../../../cpu/instructions/machineCode';
import type { Instruction } from '../../../cpu/types/instruction.types';

interface AssembledCodeModalProps {
  instructions: Instruction[];
  isOpen: boolean;
  onClose: () => void;
}

export const AssembledCodeModal: React.FC<AssembledCodeModalProps> = ({ instructions, isOpen, onClose }) => {
  const [displayFormat, setDisplayFormat] = useState<'HEX' | 'BIN' | 'BOTH'>('BOTH');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const machineCodeList: MachineCodeRepresentation[] = generateProgramMachineCode(instructions);
  const totalBytes = machineCodeList.reduce((acc, curr) => acc + curr.bytes.length, 0);

  const rawHexDump = machineCodeList.map(m => m.hexString).join(' ');

  const handleCopy = () => {
    navigator.clipboard.writeText(rawHexDump);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111827]/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-150">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />

      <div className="relative w-full max-w-5xl max-h-[88vh] bg-[#1F2937] border border-[#374151] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[#F9FAFB] z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between px-3.5 sm:px-5 py-3 sm:py-3.5 bg-[#1B2431] border-b border-[#374151] gap-2.5 sm:gap-3">
          <div className="flex items-center justify-between w-full sm:w-auto">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-800 text-slate-200 flex items-center justify-center border border-slate-700 shadow-sm shrink-0">
                <Binary className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-bold text-xs sm:text-sm tracking-wide text-[#F9FAFB] uppercase truncate">
                    Assembled Machine Code
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-800 text-slate-300 border border-slate-700 whitespace-nowrap">
                    {instructions.length} Insts • {totalBytes}B
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-[#9CA3AF] truncate hidden xs:block">
                  Harvard Program ROM Machine Bytecode
                </p>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              className="sm:hidden p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
            {/* Format Toggle */}
            <div className="flex items-center bg-[#263342] p-0.5 rounded-lg border border-[#3A4553]">
              {(['BOTH', 'HEX', 'BIN'] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setDisplayFormat(fmt)}
                  className={`px-2 sm:px-2.5 py-1 rounded text-[10px] font-bold transition-colors cursor-pointer ${
                    displayFormat === fmt
                      ? 'bg-slate-700 text-white shadow-sm'
                      : 'text-[#9CA3AF] hover:text-[#F9FAFB]'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Copy Hex */}
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#263342] hover:bg-[#324154] text-[#CBD5E1] border border-[#3A4553] transition-colors cursor-pointer"
              title="Copy Raw Hex Bytecode"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Hex'}</span>
            </button>

            {/* Desktop Close */}
            <button
              onClick={onClose}
              className="hidden sm:inline-flex p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Machine Code Table */}
        <div className="flex-1 overflow-auto p-4 space-y-3 font-mono text-xs">
          <div className="rounded-xl border border-[#374151] overflow-x-auto bg-[#111827]">
            <table className="w-full text-left min-w-[780px]">
              <thead className="bg-[#18202C] text-[#9CA3AF] text-[10px] uppercase border-b border-[#374151] sticky top-0">
                <tr>
                  <th className="py-2.5 px-3 whitespace-nowrap">ROM Addr</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Opcode</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Assembly Source</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Addressing Mode</th>
                  {(displayFormat === 'HEX' || displayFormat === 'BOTH') && (
                    <th className="py-2.5 px-3 whitespace-nowrap">Machine Code (Hex)</th>
                  )}
                  {(displayFormat === 'BIN' || displayFormat === 'BOTH') && (
                    <th className="py-2.5 px-3 whitespace-nowrap">Binary Bitfield</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263342]">
                {machineCodeList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-[#1F2937]/60 transition-colors">
                    {/* ROM Address */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="font-bold text-sky-400 font-mono">{item.addressHex}</span>
                      <span className="text-[10px] text-[#6B7280] ml-1.5 font-mono">({item.address})</span>
                    </td>

                    {/* Opcode */}
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-100 font-mono">{item.opcode}</span>
                        <span className="text-[10px] px-1 rounded bg-[#263342] text-[#9CA3AF] font-mono">
                          {item.opcodeHex}
                        </span>
                      </div>
                    </td>

                    {/* Mnemonic */}
                    <td className="py-2.5 px-3 font-bold text-[#F9FAFB] whitespace-nowrap">
                      {item.mnemonic}
                    </td>

                    {/* Addressing Mode */}
                    <td className="py-2.5 px-3 text-[#9CA3AF] text-[11px] whitespace-nowrap">
                      {item.addressingMode}
                    </td>

                    {/* Hex Code */}
                    {(displayFormat === 'HEX' || displayFormat === 'BOTH') && (
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1 flex-nowrap whitespace-nowrap">
                          {item.bytes.map((b, bIdx) => (
                            <span 
                              key={bIdx}
                              className={`px-1.5 py-0.5 rounded text-[11px] font-bold font-mono whitespace-nowrap ${
                                bIdx === 0 
                                  ? 'bg-sky-950/80 text-sky-400 border border-sky-800' 
                                  : 'bg-[#263342] text-amber-300 border border-[#3A4553]'
                              }`}
                            >
                              {b.toString(16).padStart(2, '0').toUpperCase()}
                            </span>
                          ))}
                        </div>
                      </td>
                    )}

                    {/* Binary Bitfield */}
                    {(displayFormat === 'BIN' || displayFormat === 'BOTH') && (
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 flex-nowrap whitespace-nowrap text-[10px]">
                          {item.bytes.map((b, bIdx) => (
                            <span 
                              key={bIdx}
                              className={`px-1.5 py-0.5 rounded font-mono whitespace-nowrap ${
                                bIdx === 0 
                                  ? 'bg-sky-950 text-sky-300 border border-sky-800' 
                                  : 'bg-[#18202C] text-slate-300 border border-[#374151]'
                              }`}
                            >
                              {b.toString(2).padStart(8, '0')}
                            </span>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Raw Program ROM Byte Dump */}
          <div className="p-3 bg-[#18202C] border border-[#374151] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
              <span className="font-semibold text-[#CBD5E1] uppercase tracking-wide">
                Contiguous Program ROM Memory Image
              </span>
              <span>{totalBytes} Bytes Total</span>
            </div>
            <div className="p-2.5 bg-[#111827] rounded-lg border border-[#263342] font-mono text-xs text-[#34D399] break-all leading-relaxed">
              {rawHexDump}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-[#1B2431] border-t border-[#374151] flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="text-[11px]">
            In Harvard Architecture, Program ROM byte stream is completely isolated from Data RAM space.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#263342] hover:bg-[#324154] text-[#F9FAFB] rounded-lg font-medium text-xs border border-[#3A4553] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
