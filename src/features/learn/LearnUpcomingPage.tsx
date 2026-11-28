import React from 'react';
import { BookOpen, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useSimulatorStore } from '../../store/simulatorStore';

export const LearnUpcomingPage: React.FC = () => {
  const { navigateTo } = useSimulatorStore();

  const upcomingLessons = [
    {
      title: 'Module 1: The Von Neumann & Harvard Architectures',
      description: 'Understanding bus contention, shared vs separate instruction and data memory, and CPU internal pipelines.',
      topics: ['Memory Bottlenecks', 'Register Files', 'Harvard vs Von Neumann'],
    },
    {
      title: 'Module 2: The Machine Cycle Deep Dive',
      description: 'Step-by-step breakdown of Fetch, Decode, Execute, Memory Access, and Write-Back at clock pulse level.',
      topics: ['Clock Cycles & T-States', 'Control Line Assertions', 'Program Counter Latching'],
    },
    {
      title: 'Module 3: Arithmetic Logic Unit & Binary Logic',
      description: 'How logic gates (AND, OR, XOR, NOT, Adders) form the computational core of a processor.',
      topics: ['Ripple Carry vs Lookahead Adders', 'Two’s Complement', 'Flag Register Generation'],
    },
    {
      title: 'Module 4: Addressing Modes & Memory Hierarchies',
      description: 'Immediate, direct, register indirect, and indexed addressing modes explored with animated datapaths.',
      topics: ['Effective Address Calculation', 'MAR/MDR Interfacing', 'Memory Timing Diagrams'],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 text-[#F9FAFB]">
      {/* Header Banner */}
      <div className="bg-[#1F2937] border border-[#374151] rounded-xl p-8 shadow-md mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-lg bg-[#064E3B] text-[#34D399] border border-emerald-500/40">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-[#F9FAFB]">Guided Learning & Concepts</h1>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#78350F] text-[#FBBF24] border border-amber-500/40">
                Phase 2 Roadmap
              </span>
            </div>
            <p className="text-sm text-[#9CA3AF] mt-1">
              Curated conceptual explanations, visual hardware breakdowns, and guided lessons on computer organisation.
            </p>
          </div>
        </div>

        <div className="bg-[#18202F] border border-[#374151] rounded-lg p-4 mt-6">
          <p className="text-sm text-[#E5E7EB] leading-relaxed">
            In Phase 1, you can explore computer organisation hands-on right now inside the <strong className="text-[#34D399]">Basic Simulator</strong>. 
            All simulated CPU operations, ALU calculations, and memory cycles in the simulator include real-time educational explanations of what happens before, during, and after each instruction.
          </p>
          <div className="mt-4">
            <button
              onClick={() => navigateTo('basic-simulator')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#064E3B] hover:bg-emerald-800 text-[#34D399] text-sm font-medium rounded-lg border border-emerald-500/50 transition-colors shadow-sm"
            >
              <span>Launch Basic Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Planned Modules Overview */}
      <h2 className="text-lg font-semibold text-[#F9FAFB] mb-4 flex items-center gap-2">
        <Layers className="w-5 h-5 text-[#9CA3AF]" />
        <span>Planned Curriculum Modules</span>
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {upcomingLessons.map((lesson, idx) => (
          <div key={idx} className="bg-[#1F2937] border border-[#374151] rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#34D399] mb-2">
              <span className="w-2 h-2 rounded-full bg-[#34D399]"></span>
              <span>Planned Module</span>
            </div>
            <h3 className="font-semibold text-[#F9FAFB] text-base mb-2">{lesson.title}</h3>
            <p className="text-xs text-[#9CA3AF] leading-relaxed mb-4">{lesson.description}</p>
            <div className="space-y-1.5 border-t border-[#374151] pt-3">
              {lesson.topics.map((t, tIdx) => (
                <div key={tIdx} className="flex items-center gap-2 text-xs text-[#9CA3AF]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
