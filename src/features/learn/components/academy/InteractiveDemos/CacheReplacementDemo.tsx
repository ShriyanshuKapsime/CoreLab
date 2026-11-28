import React, { useState } from 'react';

interface CacheSlot {
  lineId: number;
  block: string | null;
  age: number; // for LRU / FIFO
  loadedOrder: number;
}

export const CacheReplacementDemo: React.FC = () => {
  const [policy, setPolicy] = useState<'LRU' | 'FIFO'>('LRU');
  const [slots, setSlots] = useState<CacheSlot[]>([
    { lineId: 0, block: 'A', age: 3, loadedOrder: 1 },
    { lineId: 1, block: 'B', age: 2, loadedOrder: 2 },
    { lineId: 2, block: 'C', age: 1, loadedOrder: 3 },
    { lineId: 3, block: null, age: 0, loadedOrder: 0 }
  ]);
  const [hits, setHits] = useState<number>(0);
  const [misses, setMisses] = useState<number>(0);
  const [lastAction, setLastAction] = useState<string>('Cache initialized with 3 resident blocks (A, B, C). Slot 3 is empty.');
  const [tick, setTick] = useState<number>(4);

  const handleAccessBlock = (blockName: string) => {
    const currentTick = tick + 1;
    setTick(currentTick);

    // 1. Check for Hit
    const hitIndex = slots.findIndex((s) => s.block === blockName);
    if (hitIndex !== -1) {
      setHits((h) => h + 1);
      setLastAction(`HIT: Block ${blockName} found in Line ${hitIndex}!`);
      if (policy === 'LRU') {
        // Update access timestamp for LRU
        setSlots((prev) =>
          prev.map((s, idx) => (idx === hitIndex ? { ...s, age: currentTick } : s))
        );
      }
      return;
    }

    // 2. Cache Miss
    setMisses((m) => m + 1);

    // 3. Find empty slot or victim
    const emptyIndex = slots.findIndex((s) => s.block === null);
    if (emptyIndex !== -1) {
      setSlots((prev) =>
        prev.map((s, idx) =>
          idx === emptyIndex
            ? { ...s, block: blockName, age: currentTick, loadedOrder: currentTick }
            : s
        )
      );
      setLastAction(`COMPULSORY MISS: Block ${blockName} loaded into empty Line ${emptyIndex}.`);
      return;
    }

    // 4. Must evict according to policy
    let victimIndex = 0;
    if (policy === 'LRU') {
      // Find slot with lowest age (least recently used)
      let oldest = slots[0].age;
      slots.forEach((s, idx) => {
        if (s.age < oldest) {
          oldest = s.age;
          victimIndex = idx;
        }
      });
    } else {
      // FIFO: Find slot with lowest loadedOrder
      let oldestLoad = slots[0].loadedOrder;
      slots.forEach((s, idx) => {
        if (s.loadedOrder < oldestLoad) {
          oldestLoad = s.loadedOrder;
          victimIndex = idx;
        }
      });
    }

    const victimBlock = slots[victimIndex].block;
    setSlots((prev) =>
      prev.map((s, idx) =>
        idx === victimIndex
          ? { ...s, block: blockName, age: currentTick, loadedOrder: currentTick }
          : s
      )
    );
    setLastAction(
      `CAPACITY MISS: Evicted victim Block ${victimBlock} from Line ${victimIndex} (${policy} policy). Loaded ${blockName}.`
    );
  };

  const handleReset = () => {
    setSlots([
      { lineId: 0, block: 'A', age: 1, loadedOrder: 1 },
      { lineId: 1, block: 'B', age: 2, loadedOrder: 2 },
      { lineId: 2, block: 'C', age: 3, loadedOrder: 3 },
      { lineId: 3, block: null, age: 0, loadedOrder: 0 }
    ]);
    setHits(0);
    setMisses(0);
    setTick(4);
    setLastAction('Cache reset to initial state.');
  };

  const totalAccesses = hits + misses;
  const hitRate = totalAccesses > 0 ? ((hits / totalAccesses) * 100).toFixed(1) : '0.0';

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              INTERACTIVE CACHE REPLACEMENT &amp; EVICTION LABORATORY
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Test Least Recently Used (LRU) vs First-In First-Out (FIFO) replacement algorithms and observe eviction decisions.
          </p>
        </div>

        {/* Policy Selector & Reset */}
        <div className="flex items-center gap-2">
          <div className="flex rounded border border-[#334155] overflow-hidden text-xs font-mono font-bold">
            <button
              onClick={() => setPolicy('LRU')}
              className={`px-3 py-1 cursor-pointer ${
                policy === 'LRU' ? 'bg-amber-500 text-slate-950' : 'bg-[#161F2E] text-slate-300'
              }`}
            >
              LRU
            </button>
            <button
              onClick={() => setPolicy('FIFO')}
              className={`px-3 py-1 cursor-pointer ${
                policy === 'FIFO' ? 'bg-amber-500 text-slate-950' : 'bg-[#161F2E] text-slate-300'
              }`}
            >
              FIFO
            </button>
          </div>
          <button
            onClick={handleReset}
            className="px-2.5 py-1 text-xs font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Access Block Buttons */}
      <div className="mb-4">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono block mb-2">
          Request Memory Block from CPU:
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          {['A', 'B', 'C', 'D', 'E', 'F'].map((b) => (
            <button
              key={b}
              onClick={() => handleAccessBlock(b)}
              className="w-11 h-10 rounded bg-[#161F2E] hover:bg-sky-950 hover:border-sky-500 border border-[#334155] font-mono font-bold text-sm text-white transition-all cursor-pointer shadow-sm active:scale-95"
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 4 Cache Lines Grid */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 font-mono block mb-2.5">
            4-Line Cache Directory ({policy} Mode)
          </span>

          <div className="space-y-2 font-mono text-xs">
            {slots.map((slot) => {
              const isResident = slot.block !== null;
              return (
                <div
                  key={slot.lineId}
                  className={`p-2.5 rounded border flex items-center justify-between ${
                    isResident
                      ? 'bg-[#161F2E] border-slate-700 text-slate-200'
                      : 'bg-[#0B0F19] border-dashed border-slate-800 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] text-slate-400">
                      Line {slot.lineId}
                    </span>
                    <span className="font-bold text-white text-sm">
                      {isResident ? `Block [${slot.block}]` : '(Empty Slot)'}
                    </span>
                  </div>

                  {isResident && (
                    <span className="text-[10px] text-slate-400 font-mono">
                      {policy === 'LRU' ? `Last Access: T=${slot.age}` : `Loaded: T=${slot.loadedOrder}`}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Statistics & Activity Log */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono block mb-2.5">
              Cache Hit / Miss Ratio
            </span>

            <div className="grid grid-cols-3 gap-2 text-center font-mono mb-3">
              <div className="bg-[#0B0F19] p-2 rounded border border-[#1E293B]">
                <span className="text-[10px] text-slate-400 block">Hits</span>
                <span className="text-base font-bold text-emerald-400">{hits}</span>
              </div>
              <div className="bg-[#0B0F19] p-2 rounded border border-[#1E293B]">
                <span className="text-[10px] text-slate-400 block">Misses</span>
                <span className="text-base font-bold text-rose-400">{misses}</span>
              </div>
              <div className="bg-[#0B0F19] p-2 rounded border border-[#1E293B]">
                <span className="text-[10px] text-slate-400 block">Hit Rate</span>
                <span className="text-base font-bold text-sky-400">{hitRate}%</span>
              </div>
            </div>

            <div className="bg-[#0B0F19] p-3 rounded border border-[#1E293B] text-xs font-mono text-slate-300">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">
                Last Memory Event
              </span>
              <span>{lastAction}</span>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-[#1E293B] pt-2 mt-3 font-normal">
            LRU exploits temporal locality by preserving the blocks accessed most recently in time.
          </div>
        </div>
      </div>
    </div>
  );
};
