import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Radio, 
  CircleDot
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import type { RegisterName } from '../../../cpu/types/cpu.types';

export const AdvancedDebuggerPanel: React.FC = () => {
  const {
    breakpoints,
    toggleBreakpoint,
    clearBreakpoints,
    watchpoints,
    addWatchpoint,
    removeWatchpoint,
    clearWatchpoints,
    parsedInstructions,
  } = useAdvancedSimulatorStore();

  // Watchpoint form state
  const [targetType, setTargetType] = useState<'register' | 'memory' | 'flag'>('register');
  const [targetName, setTargetName] = useState<string>('R0');
  const [condition, setCondition] = useState<'change' | 'equals' | 'greater'>('change');
  const [targetVal, setTargetVal] = useState<string>('0');

  const handleAddWatchpoint = (e: React.FormEvent) => {
    e.preventDefault();
    let numVal: number | undefined;
    if (condition !== 'change') {
      const parsed = parseInt(targetVal, 10);
      numVal = isNaN(parsed) ? 0 : parsed;
    }

    addWatchpoint({
      type: targetType,
      target: targetName,
      condition,
      targetValue: numVal,
    });
  };

  const registersList: RegisterName[] = ['R0', 'R1', 'R2', 'R3', 'ACC', 'MAR', 'MDR', 'PC'];
  const flagsList = ['zero', 'carry', 'negative', 'overflow'];

  return (
    <div className="space-y-4">
      {/* Breakpoints Section */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CircleDot className="w-4 h-4 text-red-400" />
            <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
              Active Breakpoints ({breakpoints.size})
            </span>
          </div>

          {breakpoints.size > 0 && (
            <button
              onClick={() => clearBreakpoints()}
              className="text-[10px] text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {breakpoints.size === 0 ? (
          <div className="py-4 text-center text-xs text-[#9CA3AF] bg-[#18202C] rounded-lg border border-[#263342]">
            No breakpoints set. Click the red dots in the Assembly Editor gutter to set breakpoints.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {Array.from(breakpoints).map((addr) => {
              const inst = parsedInstructions.find((i) => i.address === addr);
              return (
                <div
                  key={addr}
                  className="flex items-center justify-between px-2.5 py-1.5 bg-[#18202C] border border-[#263342] rounded-lg text-xs font-mono"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
                    <span className="text-[#34D399] font-bold">
                      0x{addr.toString(16).padStart(2, '0').toUpperCase()}
                    </span>
                    <span className="text-[#F9FAFB]">{inst ? inst.raw : 'Instruction'}</span>
                  </div>

                  <button
                    onClick={() => toggleBreakpoint(addr)}
                    className="p-1 text-[#6B7280] hover:text-red-400 transition-colors cursor-pointer"
                    title="Remove breakpoint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Watchpoints Section */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-3 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-[#34D399]" />
            <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
              Hardware Watchpoints ({watchpoints.length})
            </span>
          </div>

          {watchpoints.length > 0 && (
            <button
              onClick={() => clearWatchpoints()}
              className="text-[10px] text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear All</span>
            </button>
          )}
        </div>

        {/* Add Watchpoint Form */}
        <form onSubmit={handleAddWatchpoint} className="bg-[#18202C] p-2.5 rounded-lg border border-[#263342] space-y-2">
          <div className="text-[11px] font-semibold text-[#CBD5E1] flex items-center gap-1">
            <Plus className="w-3 h-3 text-[#34D399]" />
            <span>Add Hardware Watchpoint</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {/* Target Type & Name */}
            <div>
              <label className="text-[10px] text-[#9CA3AF] block mb-1">Target Element</label>
              <div className="flex gap-1">
                <select
                  value={targetType}
                  onChange={(e) => {
                    const nextType = e.target.value as 'register' | 'memory' | 'flag';
                    setTargetType(nextType);
                    if (nextType === 'register') setTargetName('R0');
                    if (nextType === 'flag') setTargetName('zero');
                    if (nextType === 'memory') setTargetName('50');
                  }}
                  className="bg-[#1F2937] text-white text-xs px-2 py-1 rounded border border-[#374151] focus:outline-none"
                >
                  <option value="register">Register</option>
                  <option value="flag">Flag</option>
                  <option value="memory">RAM Address</option>
                </select>

                {targetType === 'register' && (
                  <select
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                    className="flex-1 bg-[#1F2937] text-white text-xs px-2 py-1 rounded border border-[#374151] focus:outline-none"
                  >
                    {registersList.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                )}

                {targetType === 'flag' && (
                  <select
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                    className="flex-1 bg-[#1F2937] text-white text-xs px-2 py-1 rounded border border-[#374151] focus:outline-none capitalize"
                  >
                    {flagsList.map((f) => (
                      <option key={f} value={f}>{f.toUpperCase()}</option>
                    ))}
                  </select>
                )}

                {targetType === 'memory' && (
                  <input
                    type="text"
                    value={targetName}
                    onChange={(e) => setTargetName(e.target.value)}
                    placeholder="e.g. 50 or 0x10"
                    className="flex-1 bg-[#1F2937] text-white text-xs font-mono px-2 py-1 rounded border border-[#374151] focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Condition */}
            <div>
              <label className="text-[10px] text-[#9CA3AF] block mb-1">Trigger Condition</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as 'change' | 'equals' | 'greater')}
                className="w-full bg-[#1F2937] text-white text-xs px-2 py-1 rounded border border-[#374151] focus:outline-none"
              >
                <option value="change">On Any Change</option>
                <option value="equals">Value Equals (=)</option>
                <option value="greater">Value Greater Than (&gt;)</option>
              </select>
            </div>

            {/* Value Threshold (if equals/greater) */}
            <div>
              <label className="text-[10px] text-[#9CA3AF] block mb-1">Target Value</label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  disabled={condition === 'change'}
                  value={condition === 'change' ? 'Any' : targetVal}
                  onChange={(e) => setTargetVal(e.target.value)}
                  className={`flex-1 bg-[#1F2937] text-white text-xs font-mono px-2 py-1 rounded border border-[#374151] focus:outline-none ${
                    condition === 'change' ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                />
                <button
                  type="submit"
                  className="px-3 py-1 bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] rounded text-xs font-semibold border border-emerald-500/40 transition-colors cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Watchpoints List */}
        {watchpoints.length === 0 ? (
          <div className="py-4 text-center text-xs text-[#9CA3AF] bg-[#18202C] rounded-lg border border-[#263342]">
            No watchpoints configured. Add one above to automatically pause execution when values update.
          </div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {watchpoints.map((wp) => (
              <div
                key={wp.id}
                className={`flex items-center justify-between p-2 rounded-lg border text-xs font-mono transition-all ${
                  wp.triggered
                    ? 'bg-amber-950/60 border-amber-600/70 shadow-sm'
                    : 'bg-[#18202C] border-[#263342]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${wp.triggered ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                  <span className="font-bold text-[#F9FAFB] uppercase">{wp.type}: {wp.target}</span>
                  <span className="text-[#9CA3AF]">
                    ({wp.condition === 'change' ? 'On Change' : `${wp.condition} ${wp.targetValue}`})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-[#CBD5E1]">
                    Val: <span className="font-bold text-[#34D399]">{String(wp.currValue)}</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#263342] text-[#9CA3AF]">
                    Hits: {wp.hitCount}
                  </span>
                  <button
                    onClick={() => removeWatchpoint(wp.id)}
                    className="text-[#6B7280] hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
