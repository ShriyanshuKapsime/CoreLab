import React, { useRef, useState, useMemo } from 'react';
import { 
  Play, 
  RotateCcw, 
  AlertCircle, 
  CheckCircle2, 
  Code2, 
  FileCode, 
  ChevronDown,
  Info,
  Binary,
  AlertTriangle
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import { ADVANCED_SAMPLE_PROGRAMS } from '../../../data/advancedSamples';
import { AssembledCodeModal } from './AssembledCodeModal';

interface AutocompleteItem {
  label: string;
  type: 'opcode' | 'register' | 'label';
  syntax: string;
  description: string;
}

const AUTOCOMPLETE_ITEMS: AutocompleteItem[] = [
  // Opcodes
  { label: 'MOV', type: 'opcode', syntax: 'MOV <dest>, <src | imm>', description: 'Transfer 8-bit data into register' },
  { label: 'LOAD', type: 'opcode', syntax: 'LOAD <dest>, [<addr | ptr>]', description: 'Load byte from RAM into register' },
  { label: 'STORE', type: 'opcode', syntax: 'STORE [<addr | ptr>], <src>', description: 'Store register byte into RAM' },
  { label: 'ADD', type: 'opcode', syntax: 'ADD <dest>, <src | imm>', description: 'ALU addition with status flags (Z, C, N, V)' },
  { label: 'SUB', type: 'opcode', syntax: 'SUB <dest>, <src | imm>', description: 'ALU subtraction with borrow flag' },
  { label: 'INC', type: 'opcode', syntax: 'INC <dest>', description: 'Increment register by 1' },
  { label: 'DEC', type: 'opcode', syntax: 'DEC <dest>', description: 'Decrement register by 1' },
  { label: 'AND', type: 'opcode', syntax: 'AND <dest>, <src | imm>', description: 'Bitwise AND logic gate' },
  { label: 'OR', type: 'opcode', syntax: 'OR <dest>, <src | imm>', description: 'Bitwise OR logic gate' },
  { label: 'XOR', type: 'opcode', syntax: 'XOR <dest>, <src | imm>', description: 'Bitwise XOR toggle gate' },
  { label: 'NOT', type: 'opcode', syntax: 'NOT <dest>', description: 'Bitwise one\'s complement inversion' },
  { label: 'JMP', type: 'opcode', syntax: 'JMP <target_label>', description: 'Unconditional jump to instruction address' },
  { label: 'JZ', type: 'opcode', syntax: 'JZ <target_label>', description: 'Conditional jump if Zero flag is SET (Z=1)' },
  { label: 'JNZ', type: 'opcode', syntax: 'JNZ <target_label>', description: 'Conditional jump if Zero flag is CLEAR (Z=0)' },
  { label: 'HALT', type: 'opcode', syntax: 'HALT', description: 'Terminate CPU clock pulse sequencer' },

  // Registers
  { label: 'R0', type: 'register', syntax: 'R0 (General Purpose)', description: '8-bit General Purpose Register 0' },
  { label: 'R1', type: 'register', syntax: 'R1 (General Purpose)', description: '8-bit General Purpose Register 1' },
  { label: 'R2', type: 'register', syntax: 'R2 (General Purpose)', description: '8-bit General Purpose Register 2' },
  { label: 'R3', type: 'register', syntax: 'R3 (General Purpose)', description: '8-bit General Purpose Register 3' },
  { label: 'ACC', type: 'register', syntax: 'ACC (Accumulator)', description: 'Primary 8-bit Math & Logic Accumulator' },
  { label: 'MAR', type: 'register', syntax: 'MAR (Memory Address)', description: 'Holds RAM physical address bus value' },
  { label: 'MDR', type: 'register', syntax: 'MDR (Memory Data)', description: 'Buffers read/written data to RAM' },
  { label: 'PC', type: 'register', syntax: 'PC (Program Counter)', description: 'Holds address of instruction in ROM' },
];

const OPCODES = new Set(['MOV', 'LOAD', 'STORE', 'ADD', 'SUB', 'INC', 'DEC', 'AND', 'OR', 'XOR', 'NOT', 'JMP', 'JZ', 'JNZ', 'HALT']);
const REGISTERS = new Set(['PC', 'IR', 'ACC', 'R0', 'R1', 'R2', 'R3', 'MAR', 'MDR']);

export const AssemblyEditor: React.FC = () => {
  const {
    sourceCode,
    setSourceCode,
    selectedSample,
    loadSample,
    assembleCode,
    assemblyErrors,
    isAssembled,
    parsedInstructions,
    breakpoints,
    toggleBreakpoint,
    snapshot,
  } = useAdvancedSimulatorStore();

  const [showSampleDropdown, setShowSampleDropdown] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showMachineCodeModal, setShowMachineCodeModal] = useState(false);

  // Autocomplete state
  const [autocompleteVisible, setAutocompleteVisible] = useState(false);
  const [autocompleteItems, setAutocompleteItems] = useState<AutocompleteItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [cursorWordRange, setCursorWordRange] = useState<{ start: number; end: number; word: string } | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  const lines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  // Parse errors map by line number
  const errorMap = useMemo(() => {
    const map = new Map<number, string>();
    assemblyErrors.forEach((err) => {
      const match = err.match(/Line\s+(\d+):\s*(.*)/i);
      if (match) {
        map.set(parseInt(match[1], 10), match[2]);
      } else {
        map.set(1, err);
      }
    });
    return map;
  }, [assemblyErrors]);

  // Extract custom labels from source code for autocomplete
  const dynamicLabels = useMemo(() => {
    const labels: AutocompleteItem[] = [];
    lines.forEach((line) => {
      const match = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*):/);
      if (match) {
        labels.push({
          label: match[1],
          type: 'label',
          syntax: `${match[1]}: (Label)`,
          description: 'Jump target label defined in program',
        });
      }
    });
    return labels;
  }, [lines]);

  // Map each line number (1-based) to an instruction address if one exists on that line
  const lineToInstructionMap = useMemo(() => {
    const map = new Map<number, { address: number; raw: string }>();
    parsedInstructions.forEach((inst) => {
      if (inst.lineNumber) {
        map.set(inst.lineNumber, { address: inst.address, raw: inst.raw });
      }
    });
    return map;
  }, [parsedInstructions]);

  // Synchronize textarea scrolling with the syntax-highlighted <pre> background
  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  // Check and trigger autocomplete based on cursor position
  const updateAutocomplete = (text: string, cursor: number) => {
    const textBefore = text.slice(0, cursor);
    const match = textBefore.match(/([a-zA-Z0-9_]+)$/);

    if (!match) {
      setAutocompleteVisible(false);
      setCursorWordRange(null);
      return;
    }

    const word = match[1];
    const wordStart = cursor - word.length;
    const upperWord = word.toUpperCase();

    // Pool of candidates
    const allCandidates = [...AUTOCOMPLETE_ITEMS, ...dynamicLabels];
    const filtered = allCandidates.filter(item => 
      item.label.toUpperCase().startsWith(upperWord) && item.label.toUpperCase() !== upperWord
    );

    if (filtered.length > 0) {
      setAutocompleteItems(filtered.slice(0, 7));
      setSelectedIndex(0);
      setAutocompleteVisible(true);
      setCursorWordRange({ start: wordStart, end: cursor, word });
    } else {
      setAutocompleteVisible(false);
      setCursorWordRange(null);
    }
  };

  const handleSelectAutocomplete = (item: AutocompleteItem) => {
    if (!cursorWordRange || !textareaRef.current) return;

    const before = sourceCode.slice(0, cursorWordRange.start);
    const after = sourceCode.slice(cursorWordRange.end);
    const insertion = item.label;
    const newCode = before + insertion + ' ' + after;

    setSourceCode(newCode);
    setAutocompleteVisible(false);

    const newCursor = cursorWordRange.start + insertion.length + 1;
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = newCursor;
      }
    }, 10);
  };

  // Keyboard navigation for editor and autocomplete
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (autocompleteVisible && autocompleteItems.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % autocompleteItems.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + autocompleteItems.length) % autocompleteItems.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        handleSelectAutocomplete(autocompleteItems[selectedIndex]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setAutocompleteVisible(false);
        return;
      }
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;

      const newCode = sourceCode.substring(0, start) + '  ' + sourceCode.substring(end);
      setSourceCode(newCode);

      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      }, 0);
    } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      assembleCode();
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setSourceCode(val);
    updateAutocomplete(val, e.target.selectionStart);
  };

  const handleClick = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    updateAutocomplete(sourceCode, e.currentTarget.selectionStart);
  };

  // Tokenize a single line of assembly for syntax coloring
  const renderHighlightedLine = (line: string, index: number) => {
    const lineNum = index + 1;
    const hasError = errorMap.has(lineNum);

    if (!line) {
      return (
        <div key={index} className={`h-6 leading-6 ${hasError ? 'bg-red-950/30' : ''}`}>
          &nbsp;
        </div>
      );
    }

    // Split comments
    const commentMatch = line.match(/^([^;]*)(;.*)$/);
    const codePart = commentMatch ? commentMatch[1] : line;
    const commentPart = commentMatch ? commentMatch[2] : '';

    // Tokenize codePart
    const tokens = codePart.split(/(\s+|[,:[\]])/g);

    return (
      <div 
        key={index} 
        className={`h-6 leading-6 whitespace-pre px-1 rounded transition-colors ${
          hasError ? 'bg-red-950/40 border-b border-dashed border-red-500' : ''
        }`}
      >
        {tokens.map((token, tIdx) => {
          const upper = token.trim().toUpperCase();
          if (OPCODES.has(upper)) {
            return <span key={tIdx} className="text-[#38BDF8] font-bold tracking-tight">{token}</span>;
          }
          if (REGISTERS.has(upper)) {
            return <span key={tIdx} className="text-[#34D399] font-semibold">{token}</span>;
          }
          if (/^0x[0-9a-fA-F]+$/i.test(token) || /^\d+$/.test(token) || /^0b[01]+$/i.test(token)) {
            return <span key={tIdx} className="text-[#FBBF24] font-mono">{token}</span>;
          }
          if (token.startsWith('[') || token.endsWith(']')) {
            return <span key={tIdx} className="text-[#F472B6] font-bold">{token}</span>;
          }
          if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(token) && !OPCODES.has(upper) && !REGISTERS.has(upper)) {
            return <span key={tIdx} className="text-[#C084FC] font-semibold">{token}</span>;
          }
          return <span key={tIdx} className="text-[#F9FAFB]">{token}</span>;
        })}
        {commentPart && <span className="text-[#9CA3AF] italic">{commentPart}</span>}
      </div>
    );
  };

  const handleGutterClick = (lineNum: number) => {
    const instInfo = lineToInstructionMap.get(lineNum);
    if (instInfo !== undefined) {
      toggleBreakpoint(instInfo.address);
    }
  };

  return (
    <>
      <div className="flex flex-col h-full bg-[#1F2937] rounded-xl border border-[#374151] shadow-sm relative" data-tour="assembly-editor">
        {/* Top Header Bar */}
        <div className="px-3.5 py-2.5 bg-[#1B2431] border-b border-[#374151] rounded-t-xl space-y-2">
          {/* Row 1: Title & Main Action Buttons */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1 rounded bg-[#263342] border border-[#3A4553] shrink-0">
                <Code2 className="w-4 h-4 text-slate-300" />
              </div>
              <div className="min-w-0 truncate">
                <span className="text-xs font-bold text-[#F9FAFB] tracking-wide uppercase truncate">Assembly Editor</span>
                <span className="ml-2 text-[10px] text-[#9CA3AF] hidden sm:inline">Harvard ROM</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {/* Assemble & Load Button */}
              <button
                onClick={() => assembleCode()}
                data-tour="assemble-button"
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-bold rounded-lg shadow-sm transition-all cursor-pointer active:scale-95 ${
                  isAssembled && assemblyErrors.length === 0
                    ? 'bg-slate-100 hover:bg-white text-slate-950'
                    : 'bg-amber-600 hover:bg-amber-500 text-white border border-amber-400'
                }`}
                title="Assemble Source and Load into Program ROM (Ctrl+Enter)"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Assemble</span>
              </button>

              {/* View Machine Code / Disassembly Button */}
              <button
                onClick={() => setShowMachineCodeModal(true)}
                disabled={!isAssembled || parsedInstructions.length === 0}
                className={`flex items-center gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                  isAssembled && parsedInstructions.length > 0
                    ? 'bg-[#263342] hover:bg-[#324154] text-slate-200 border-[#3A4553]'
                    : 'bg-[#18202C] text-[#6B7280] border-[#2A3441] cursor-not-allowed opacity-50'
                }`}
                title="Inspect Assembled Machine Code (Hex & Binary Encoding)"
              >
                <Binary className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Machine Code</span>
              </button>

              {/* Reset / Clear Button */}
              <button
                onClick={() => {
                  if (window.confirm('Reset code to initial sample template?')) {
                    loadSample(selectedSample.id);
                  }
                }}
                className="p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg border border-[#3A4553] transition-colors cursor-pointer"
                title="Reset to Template"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setShowHelp(!showHelp)}
                className="p-1.5 text-[#9CA3AF] hover:text-[#F9FAFB] hover:bg-[#263342] rounded-lg border border-[#3A4553] transition-colors cursor-pointer"
                title="Syntax Cheat Sheet"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Row 2: Program Selector Bar (Full Width, No Text Clipping) */}
          <div className="relative">
            <button
              onClick={() => setShowSampleDropdown(!showSampleDropdown)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs font-medium text-[#F9FAFB] bg-[#263342] hover:bg-[#324154] border border-[#3A4553] rounded-lg transition-colors cursor-pointer shadow-sm group"
              title="Choose Predefined Sample Program"
            >
              <div className="flex items-center gap-2 min-w-0">
                <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate font-semibold text-[#F9FAFB]">{selectedSample.title}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#1B2431] text-[#9CA3AF] shrink-0 hidden sm:inline">
                  {selectedSample.category}
                </span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-[#9CA3AF] group-hover:text-[#F9FAFB] shrink-0 transition-transform ${showSampleDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showSampleDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowSampleDropdown(false)} 
                />
                <div className="absolute left-0 right-0 top-full mt-1.5 max-h-80 overflow-y-auto bg-[#1F2937] border border-[#374151] rounded-xl shadow-2xl z-50 p-1.5 space-y-1">
                  <div className="px-2 py-1 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wider">
                    Choose a Preset Program
                  </div>
                  {ADVANCED_SAMPLE_PROGRAMS.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => {
                        loadSample(sample.id);
                        setShowSampleDropdown(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors cursor-pointer flex flex-col gap-0.5 ${
                        selectedSample.id === sample.id
                          ? 'bg-slate-700 text-white font-semibold border border-slate-600 shadow-sm'
                          : 'text-[#F9FAFB] hover:bg-[#263342]'
                      }`}
                    >
                      <div className="font-medium flex items-center justify-between">
                        <span className="font-bold">{sample.title}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#374151] text-[#9CA3AF]">
                          {sample.category}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#9CA3AF] line-clamp-1">{sample.description}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Optional Syntax Cheat Sheet Popdown */}
        {showHelp && (
          <div className="p-3 bg-[#18202C] border-b border-[#374151] text-[11px] text-[#9CA3AF] grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div>
              <span className="font-semibold text-[#38BDF8]">Data Transfer:</span>
              <p>MOV R0, 42</p>
              <p>LOAD R1, [0x10]</p>
              <p>STORE [0x20], R0</p>
            </div>
            <div>
              <span className="font-semibold text-[#34D399]">Arithmetic:</span>
              <p>ADD R0, R1</p>
              <p>SUB R0, 10</p>
              <p>INC R0 / DEC R1</p>
            </div>
            <div>
              <span className="font-semibold text-[#FBBF24]">Logic:</span>
              <p>AND R0, 0x0F</p>
              <p>OR R0, R1</p>
              <p>XOR / NOT R0</p>
            </div>
            <div>
              <span className="font-semibold text-[#C084FC]">Branches:</span>
              <p>JMP loop</p>
              <p>JZ zero_lbl</p>
              <p>JNZ cont / HALT</p>
            </div>
          </div>
        )}

        {/* Inline Error Callout Tray */}
        {assemblyErrors.length > 0 && (
          <div className="p-2.5 bg-red-950/80 border-b border-red-800 text-xs text-red-200 space-y-1">
            <div className="flex items-center gap-2 font-bold text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>Assembly Diagnostics ({assemblyErrors.length} Error{assemblyErrors.length > 1 ? 's' : ''}):</span>
            </div>
            {assemblyErrors.map((err, idx) => (
              <div key={idx} className="flex items-start gap-1.5 pl-6 font-mono text-[11px] text-red-200">
                <span className="text-red-400">•</span>
                <span>{err}</span>
              </div>
            ))}
          </div>
        )}

        {/* Main Code Editing Canvas with Synchronized Syntax Highlighting */}
        <div className="relative flex-1 flex overflow-hidden font-mono text-xs">
          {/* Left Gutter: Line Numbers, Error Badges, Breakpoint Indicators, Active PC Pointer */}
          <div className="w-12 bg-[#1B2431] border-r border-[#374151] select-none py-3 flex flex-col shrink-0 text-right pr-2">
            {lines.map((_, idx) => {
              const lineNum = idx + 1;
              const instInfo = lineToInstructionMap.get(lineNum);
              const hasBreakpoint = instInfo !== undefined && breakpoints.has(instInfo.address);
              const isPC = instInfo !== undefined && snapshot.registers.PC === instInfo.address;
              const hasError = errorMap.has(lineNum);

              return (
                <div
                  key={idx}
                  onClick={() => handleGutterClick(lineNum)}
                  className={`h-6 leading-6 flex items-center justify-end gap-1.5 cursor-pointer group ${
                    hasError ? 'text-red-400 font-bold' : hasBreakpoint ? 'text-red-400 font-bold' : 'text-[#6B7280] hover:text-[#9CA3AF]'
                  }`}
                  title={
                    hasError
                      ? `Error on line ${lineNum}: ${errorMap.get(lineNum)}`
                      : instInfo
                      ? `Click to toggle breakpoint on address 0x${instInfo.address.toString(16).padStart(2, '0')}`
                      : undefined
                  }
                >
                  {/* Inline Error Icon in Gutter */}
                  {hasError && (
                    <span className="text-red-400 font-bold text-xs animate-bounce" title={errorMap.get(lineNum)}>
                      !
                    </span>
                  )}

                  {/* PC Arrow Indicator */}
                  {isPC && (
                    <span className="text-[#34D399] font-bold text-xs animate-pulse" title="Program Counter (PC)">
                      ▶
                    </span>
                  )}

                  {/* Breakpoint Dot */}
                  {hasBreakpoint ? (
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm" />
                  ) : (
                    !hasError && <span className="w-2 h-2 rounded-full bg-transparent group-hover:bg-red-500/40" />
                  )}

                  {/* Line Number */}
                  <span className={`text-[11px] ${hasError ? 'text-red-400 font-bold' : ''}`}>{lineNum}</span>
                </div>
              );
            })}
          </div>

          {/* Editor Center Area */}
          <div className="relative flex-1 h-full overflow-hidden">
            {/* Syntax Highlighted Display Layer (Behind) */}
            <pre
              ref={preRef}
              aria-hidden="true"
              className="absolute inset-0 p-3 m-0 overflow-hidden pointer-events-none font-mono text-xs leading-6"
            >
              {lines.map((line, idx) => renderHighlightedLine(line, idx))}
            </pre>

            {/* User Input Layer (Transparent Overlay) */}
            <textarea
              ref={textareaRef}
              value={sourceCode}
              onChange={handleTextChange}
              onClick={handleClick}
              onScroll={handleScroll}
              onKeyDown={handleKeyDown}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              className="absolute inset-0 p-3 m-0 w-full h-full bg-transparent text-transparent caret-[#34D399] font-mono text-xs leading-6 resize-none focus:outline-none focus:ring-0 selection:bg-emerald-500/30 selection:text-white"
              placeholder="; Write 8-bit assembly here..."
            />

            {/* Floating Autocomplete Dropdown */}
            {autocompleteVisible && autocompleteItems.length > 0 && (
              <div 
                className="absolute z-50 left-12 top-10 bg-[#18202C] border border-[#374151] rounded-xl shadow-2xl p-1.5 w-64 max-h-60 overflow-y-auto space-y-0.5 animate-in fade-in zoom-in-95 duration-100"
              >
                <div className="px-2 py-1 text-[9px] font-bold text-[#9CA3AF] uppercase tracking-wider border-b border-[#263342] mb-1 flex items-center justify-between">
                  <span>Autocomplete Suggestions</span>
                  <span className="text-[8px] text-[#6B7280]">Tab / Enter to select</span>
                </div>
                {autocompleteItems.map((item, idx) => (
                  <button
                    key={item.label}
                    onClick={() => handleSelectAutocomplete(item)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                      idx === selectedIndex
                        ? 'bg-[#064E3B] text-[#34D399] border border-emerald-500/40'
                        : 'text-[#F9FAFB] hover:bg-[#263342]'
                    }`}
                  >
                    <div>
                      <div className="font-bold flex items-center gap-1.5">
                        <span className={item.type === 'opcode' ? 'text-[#38BDF8]' : item.type === 'register' ? 'text-[#34D399]' : 'text-[#C084FC]'}>
                          {item.label}
                        </span>
                        <span className="text-[10px] text-[#9CA3AF] font-normal truncate max-w-[120px]">{item.description}</span>
                      </div>
                      <div className="text-[10px] font-mono text-[#6B7280]">{item.syntax}</div>
                    </div>
                    <span className="text-[9px] uppercase px-1 rounded bg-[#111827] text-[#9CA3AF]">
                      {item.type}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Status & Expected Outcome Tray */}
        <div className="px-3.5 py-2 bg-[#1B2431] border-t border-[#374151] flex flex-wrap items-center justify-between text-[11px] text-[#9CA3AF] gap-2">
          <div className="flex items-center gap-2">
            {isAssembled && assemblyErrors.length === 0 ? (
              <button
                onClick={() => setShowMachineCodeModal(true)}
                className="flex items-center gap-1.5 text-[#34D399] font-medium hover:underline cursor-pointer"
                title="Click to view machine bytecode & binary bitfields"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{parsedInstructions.length} Instructions Assembled</span>
                <span className="text-[10px] px-1 rounded bg-[#064E3B] text-[#34D399] ml-1">
                  View Code
                </span>
              </button>
            ) : (
              <span className="text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Needs Assembly</span>
              </span>
            )}

            {breakpoints.size > 0 && (
              <span className="px-1.5 py-0.2 rounded bg-red-950/80 text-red-300 border border-red-800 text-[10px]">
                {breakpoints.size} Breakpoint{breakpoints.size > 1 ? 's' : ''}
              </span>
            )}
          </div>

          <div className="text-[10px] text-[#6B7280]">
            Press <kbd className="px-1 py-0.5 bg-[#263342] text-[#9CA3AF] rounded border border-[#3A4553]">Ctrl+Enter</kbd> to Assemble
          </div>
        </div>

        {/* Expected Outcome Box */}
        <div className="px-3.5 py-1.5 bg-[#18202C] border-t border-[#263342] rounded-b-xl text-[10px] text-[#9CA3AF] flex items-center gap-1.5 truncate">
          <span className="font-semibold text-[#34D399] shrink-0">Expected Outcome:</span>
          <span className="truncate text-[#CBD5E1]">{selectedSample.expectedOutcome}</span>
        </div>
      </div>

      {/* Assembled Machine Code Disassembly Modal */}
      <AssembledCodeModal
        instructions={parsedInstructions}
        isOpen={showMachineCodeModal}
        onClose={() => setShowMachineCodeModal(false)}
      />
    </>
  );
};
