import React from 'react';
import { 
  Activity, 
  BarChart3, 
  Clock, 
  GitBranch, 
  Database, 
  TrendingUp
} from 'lucide-react';
import { useAdvancedSimulatorStore } from '../../../store/advancedSimulatorStore';
import { TourReplayButton, usePageTour } from '../../onboarding';

export const ExecutionTracePanel: React.FC = () => {
  usePageTour('execution-trace');
  const { executionTrace, performanceStats } = useAdvancedSimulatorStore();

  const totalOps = Object.values(performanceStats.opcodeDistribution).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      {/* Performance Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" data-tour="trace-registers">
        {/* CPI Card */}
        <div className="p-3 bg-[#1F2937] border border-[#374151] rounded-xl">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
            <span>CPI (Avg Cycles / Inst)</span>
            <TrendingUp className="w-3.5 h-3.5 text-[#34D399]" />
          </div>
          <div className="text-xl font-bold font-mono text-[#F9FAFB]">
            {performanceStats.cpi.toFixed(2)}
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">Harvard multi-cycle baseline</div>
        </div>

        {/* Cycles Card */}
        <div className="p-3 bg-[#1F2937] border border-[#374151] rounded-xl">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
            <span>Total Clock Cycles</span>
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-[#F9FAFB]">
            {performanceStats.totalCycles}
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">T-States / clock pulses</div>
        </div>

        {/* Memory Bandwidth Card */}
        <div className="p-3 bg-[#1F2937] border border-[#374151] rounded-xl">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
            <span>Memory Accesses</span>
            <Database className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold font-mono text-[#F9FAFB] flex items-center gap-2">
            <span>R:{performanceStats.memoryReads}</span>
            <span className="text-[#6B7280]">/</span>
            <span>W:{performanceStats.memoryWrites}</span>
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">Data RAM bus transactions</div>
        </div>

        {/* Branches Card */}
        <div className="p-3 bg-[#1F2937] border border-[#374151] rounded-xl">
          <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
            <span>Branches Taken</span>
            <GitBranch className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl font-bold font-mono text-[#F9FAFB]">
            {performanceStats.branchesTaken} / {performanceStats.branchesTotal}
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">
            {performanceStats.branchesTotal > 0
              ? `${Math.round((performanceStats.branchesTaken / performanceStats.branchesTotal) * 100)}% taken rate`
              : 'No branches evaluated'}
          </div>
        </div>
      </div>

      {/* Opcode Frequency Distribution */}
      {totalOps > 0 && (
        <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-3 space-y-2" data-tour="trace-flags">
          <div className="flex items-center justify-between text-xs font-bold text-[#F9FAFB] uppercase tracking-wide">
            <div className="flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#38BDF8]" />
              <span>Instruction Mix Breakdown</span>
            </div>
            <span className="text-[10px] font-mono text-[#9CA3AF]">{totalOps} total operations</span>
          </div>

          <div className="space-y-1.5 pt-1">
            {Object.entries(performanceStats.opcodeDistribution)
              .sort(([, a], [, b]) => b - a)
              .map(([op, count]) => {
                const pct = Math.round((count / totalOps) * 100);
                return (
                  <div key={op} className="space-y-0.5 font-mono text-[11px]">
                    <div className="flex justify-between text-[#9CA3AF]">
                      <span className="font-bold text-[#F9FAFB]">{op}</span>
                      <span>{count} insts ({pct}%)</span>
                    </div>
                    <div className="w-full bg-[#111827] h-2 rounded-full overflow-hidden border border-[#263342]">
                      <div
                        className="h-full bg-[#34D399] rounded-full transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Step Execution Trace Table */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl overflow-hidden shadow-sm" data-tour="trace-header">
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#1B2431] border-b border-[#374151] gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Activity className="w-4 h-4 text-[#34D399] shrink-0" />
            <span className="text-xs font-bold text-[#F9FAFB] uppercase tracking-wide truncate">
              Execution Trace ({executionTrace.length})
            </span>
            <TourReplayButton tourId="execution-trace" label="Trace Tour" />
          </div>
          <span className="text-[10px] text-[#9CA3AF] hidden sm:inline shrink-0">Recent instruction transitions</span>
        </div>

        {executionTrace.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#9CA3AF]">
            Simulation trace is empty. Step or run instructions to record register and memory state diffs.
          </div>
        ) : (
          <div className="max-h-72 overflow-y-auto overflow-x-auto scrollbar-thin" data-tour="trace-export">
            <table className="min-w-[580px] w-full text-left font-mono text-xs">
              <thead className="bg-[#18202C] text-[#9CA3AF] text-[10px] uppercase border-b border-[#374151] sticky top-0">
                <tr>
                  <th className="py-1.5 px-3">Step</th>
                  <th className="py-1.5 px-3">PC</th>
                  <th className="py-1.5 px-3">Instruction</th>
                  <th className="py-1.5 px-3">Register Changes</th>
                  <th className="py-1.5 px-3">Flags</th>
                  <th className="py-1.5 px-3">Memory</th>
                  <th className="py-1.5 px-3">Cycle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#263342]">
                {executionTrace.map((entry) => (
                  <tr key={entry.step} className="hover:bg-[#263342]/60 transition-colors">
                    <td className="py-1.5 px-3 text-[#9CA3AF]">#{entry.step}</td>
                    <td className="py-1.5 px-3 font-bold text-[#34D399]">
                      0x{entry.pc.toString(16).padStart(2, '0').toUpperCase()}
                    </td>
                    <td className="py-1.5 px-3 font-bold text-[#F9FAFB]">{entry.raw}</td>
                    <td className="py-1.5 px-3">
                      {Object.keys(entry.changedRegisters).length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(entry.changedRegisters).map(([reg, diff]) => (
                            <span key={reg} className="px-1 py-0.2 rounded bg-[#064E3B] text-[#34D399] text-[10px]">
                              {reg}: {diff.before} → {diff.after}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[#6B7280]">—</span>
                      )}
                    </td>
                    <td className="py-1.5 px-3">
                      {Object.keys(entry.changedFlags).length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(entry.changedFlags).map(([flg, val]) => (
                            <span key={flg} className="px-1 py-0.2 rounded bg-amber-950 text-amber-300 text-[10px]">
                              {flg.toUpperCase()}:{val ? '1' : '0'}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[#6B7280]">—</span>
                      )}
                    </td>
                    <td className="py-1.5 px-3">
                      {entry.memoryAccess ? (
                        <span className="text-[10px] text-purple-300">
                          {entry.memoryAccess.type} [0x{entry.memoryAccess.address.toString(16).toUpperCase()}]: {entry.memoryAccess.value}
                        </span>
                      ) : (
                        <span className="text-[#6B7280]">—</span>
                      )}
                    </td>
                    <td className="py-1.5 px-3 text-[#9CA3AF]">{entry.cycle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
