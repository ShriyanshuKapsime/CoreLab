import React from 'react';
import { Sliders, Code2, Bug, ArrowRight, Terminal } from 'lucide-react';
import { useSimulatorStore } from '../../store/simulatorStore';

export const AdvancedUpcomingPage: React.FC = () => {
  const { navigateTo } = useSimulatorStore();

  const upcomingFeatures = [
    {
      title: 'Monaco Assembly Code Editor',
      description: 'Write custom 8-bit assembly programs with autocomplete, real-time syntax error checking, and label jumping.',
      icon: <Code2 className="w-5 h-5 text-indigo-400" />,
    },
    {
      title: 'Micro-Operation Step-Through',
      description: 'Inspect exact clock-pulse sub-states (T1-T4) inside each machine cycle with control line oscilloscope views.',
      icon: <Terminal className="w-5 h-5 text-[#34D399]" />,
    },
    {
      title: 'Memory Inspector & Breakpoints',
      description: 'Set execution breakpoints on instruction addresses or memory write traps with interactive RAM hex dumping.',
      icon: <Bug className="w-5 h-5 text-amber-400" />,
    },
    {
      title: 'Custom Datapath Architectures',
      description: 'Toggle between Harvard vs Von Neumann configurations and custom register file topologies.',
      icon: <Sliders className="w-5 h-5 text-teal-400" />,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 text-[#F9FAFB]">
      {/* Header Banner */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-8 shadow-md mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-[#064E3B] text-[#34D399] border border-emerald-500/40">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[#F9FAFB]">Advanced CPU Simulator</h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#18202F] text-indigo-400 border border-indigo-500/40">
                Phase 2 Architecture
              </span>
            </div>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Custom assembly code editing, cycle-level microcode inspection, and programmable datapath debugging.
            </p>
          </div>
        </div>

        <div className="bg-[#18202F] border border-[#374151] rounded-lg p-4 mt-6">
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            The core 8-bit CPU engine has been engineered to fully support custom programs and micro-operations. 
            For Phase 1, you can execute the preloaded programs in the <strong className="text-[#34D399]">Basic Simulator</strong> with full step-by-step history, interactive ALU visualization, and memory tracking.
          </p>
          <div className="mt-4">
            <button
              onClick={() => navigateTo('basic-simulator')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] border border-emerald-500/50 text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <span>Open Basic Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Planned Feature Set */}
      <h2 className="text-lg font-semibold text-[#F9FAFB] mb-4">Planned Advanced Tooling</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {upcomingFeatures.map((feat, idx) => (
          <div key={idx} className="bg-[#1F2937] border border-[#374151] rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-[#18202F] border border-[#374151]">
                {feat.icon}
              </div>
              <h3 className="font-semibold text-[#F9FAFB] text-sm">{feat.title}</h3>
            </div>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">{feat.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
