import React from 'react';
import { HelpCircle, Brain, ArrowRight } from 'lucide-react';
import { useSimulatorStore } from '../../store/simulatorStore';

export const KnowledgeCheckUpcomingPage: React.FC = () => {
  const { navigateTo } = useSimulatorStore();

  const quizCategories = [
    {
      title: 'Machine Cycle Diagnostics',
      count: '15 Challenges',
      description: 'Trace instructions through Fetch, Decode, and Execute to predict Program Counter and register values.',
    },
    {
      title: 'Flag & Overflow Prediction',
      count: '12 Challenges',
      description: 'Calculate 8-bit two’s complement operations and predict whether Zero, Carry, or Negative flags will fire.',
    },
    {
      title: 'Memory Address Tracing',
      count: '10 Challenges',
      description: 'Identify effective addresses from MAR and verify memory reads and writes across simulated RAM.',
    },
    {
      title: 'Assembly Code Output Challenges',
      count: '20 Challenges',
      description: 'Analyze small educational assembly snippets and determine the final register state upon reaching HALT.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 text-[#F9FAFB]">
      {/* Header Banner */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-8 shadow-md mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-[#064E3B] text-[#34D399] border border-emerald-500/40">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[#F9FAFB]">Knowledge Check & Assessments</h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#064E3B] text-[#34D399] border border-emerald-500/40">
                Phase 2 Roadmap
              </span>
            </div>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Test your understanding of CPU components, instruction sequencing, and computer organisation principles.
            </p>
          </div>
        </div>

        <div className="bg-[#18202F] border border-[#374151] rounded-lg p-4 mt-6">
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            The Knowledge Check assessment system will be introduced in Phase 2. To build an intuitive grasp of CPU internals today, run the experiments in the <strong className="text-[#34D399]">Basic Simulator</strong> and observe how each instruction changes the CPU state.
          </p>
          <div className="mt-4">
            <button
              onClick={() => navigateTo('basic-simulator')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] border border-emerald-500/50 text-sm font-medium rounded-lg transition-colors shadow-sm"
            >
              <span>Practice in Basic Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Planned Assessment Categories */}
      <h2 className="text-lg font-semibold text-[#F9FAFB] mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5 text-[#9CA3AF]" />
        <span>Planned Assessment Categories</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quizCategories.map((cat, idx) => (
          <div key={idx} className="bg-[#1F2937] border border-[#374151] rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-[#F9FAFB] text-sm">{cat.title}</h3>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#18202F] text-[#9CA3AF] border border-[#374151]">
                {cat.count}
              </span>
            </div>
            <p className="text-xs text-[#9CA3AF] leading-relaxed">{cat.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
