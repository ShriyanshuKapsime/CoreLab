import React, { useState } from 'react';

export const ClockPerformanceDemo: React.FC = () => {
  const [freqMHz, setFreqMHz] = useState<number>(4); // 4 MHz default
  const [instCount, setInstCount] = useState<number>(10000); // 10,000 instructions
  const [cpi, setCpi] = useState<number>(1.5); // 1.5 CPI

  // Calculations
  const freqHz = freqMHz * 1e6;
  const clockPeriodSec = 1 / freqHz;
  const clockPeriodNs = clockPeriodSec * 1e9;
  const totalCycles = instCount * cpi;
  const cpuExecutionTimeSec = totalCycles * clockPeriodSec;
  const cpuExecutionTimeMs = cpuExecutionTimeSec * 1e3;
  const mips = (freqMHz / cpi);

  return (
    <div className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 sm:p-5 my-2">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b border-[#1E293B] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h4 className="text-sm font-bold text-white tracking-wide">
              CPU PERFORMANCE EQUATION &amp; CLOCK CALCULATOR
            </h4>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Explore the Iron Law of Processor Performance: Execution Time = Instructions × CPI × Clock Period.
          </p>
        </div>

        {/* Presets */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-400 font-semibold mr-1">Systems:</span>
          <button
            onClick={() => { setFreqMHz(1); setCpi(2.0); setInstCount(5000); }}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            CoreLab (1 MHz, 2.0 CPI)
          </button>
          <button
            onClick={() => { setFreqMHz(4.77); setCpi(4.0); setInstCount(50000); }}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Intel 8086 (4.77 MHz)
          </button>
          <button
            onClick={() => { setFreqMHz(3200); setCpi(1.1); setInstCount(10000000); }}
            className="px-2 py-1 text-[10px] font-mono bg-[#161F2E] hover:bg-[#1E293B] text-slate-300 rounded border border-[#334155] cursor-pointer"
          >
            Modern RISC (3.2 GHz)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sliders & Inputs */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400 font-mono block">
            Processor Parameter Inputs
          </span>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Clock Frequency (f)</span>
              <span className="font-mono text-white font-bold">
                {freqMHz >= 1000 ? `${(freqMHz / 1000).toFixed(2)} GHz` : `${freqMHz} MHz`}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={4000}
              step={1}
              value={freqMHz}
              onChange={(e) => setFreqMHz(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
            <div className="text-[10px] font-mono text-slate-500 mt-0.5">
              Clock Period T = {clockPeriodNs >= 1000 ? `${(clockPeriodNs / 1000).toFixed(2)} µs` : `${clockPeriodNs.toFixed(2)} ns`}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Average Cycles Per Instruction (CPI)</span>
              <span className="font-mono text-white font-bold">{cpi.toFixed(2)} cycles/inst</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={6.0}
              step={0.1}
              value={cpi}
              onChange={(e) => setCpi(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">Program Instruction Count (I)</span>
              <span className="font-mono text-white font-bold">{instCount.toLocaleString()} insts</span>
            </div>
            <input
              type="range"
              min={1000}
              max={1000000}
              step={1000}
              value={instCount}
              onChange={(e) => setInstCount(Number(e.target.value))}
              className="w-full accent-purple-400"
            />
          </div>
        </div>

        {/* Calculated Results */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-lg p-3 sm:p-4 flex flex-col justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 font-mono block mb-2">
              Performance Metrics Output
            </span>

            <div className="bg-[#0B0F19] border border-[#1E293B] rounded p-3 mb-3 text-center">
              <span className="text-[10px] font-mono text-slate-400 block mb-0.5 uppercase tracking-wider">
                Total CPU Execution Time (T_CPU)
              </span>
              <div className="text-2xl font-mono font-black text-emerald-400">
                {cpuExecutionTimeMs < 0.001
                  ? `${(cpuExecutionTimeSec * 1e6).toFixed(2)} µs`
                  : cpuExecutionTimeMs < 1
                  ? `${cpuExecutionTimeMs.toFixed(3)} ms`
                  : cpuExecutionTimeMs < 1000
                  ? `${cpuExecutionTimeMs.toFixed(1)} ms`
                  : `${cpuExecutionTimeSec.toFixed(2)} seconds`}
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-1">
                Total Cycles = {Math.round(totalCycles).toLocaleString()}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center font-mono">
              <div className="bg-[#161F2E] p-2 rounded border border-[#1E293B]">
                <span className="text-[10px] text-slate-400 block">Throughput (MIPS)</span>
                <span className="text-sm font-bold text-sky-300">{mips.toFixed(1)} MIPS</span>
              </div>
              <div className="bg-[#161F2E] p-2 rounded border border-[#1E293B]">
                <span className="text-[10px] text-slate-400 block">Cycle Period (T)</span>
                <span className="text-sm font-bold text-purple-300">
                  {clockPeriodNs < 1 ? `${(clockPeriodNs * 1000).toFixed(0)} ps` : `${clockPeriodNs.toFixed(2)} ns`}
                </span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-[#1E293B] pt-2 mt-3 font-normal">
            Halving CPI (e.g. via pipelining) halves the total execution time without needing to raise the clock frequency!
          </div>
        </div>
      </div>
    </div>
  );
};
