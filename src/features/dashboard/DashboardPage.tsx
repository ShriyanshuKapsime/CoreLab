import React from 'react';
import {
  PlayCircle,
  ArrowRight,
  BookOpen,
  Sliders,
  HelpCircle,
  Layers,
  Target,
  Check
} from 'lucide-react';
import { useSimulatorStore } from '../../store/simulatorStore';
import { CpuArchitecture } from '@/components/ui/cpu-architecture';
import RadialOrbitalTimeline, { type TimelineItem } from '@/components/ui/radial-orbital-timeline';

export const DashboardPage: React.FC = () => {
  const { navigateTo } = useSimulatorStore();
  const heroRef = React.useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = React.useState<{ x: number; y: number } | null>(null);
  const [isHovered, setIsHovered] = React.useState(false);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      setMousePos({ x, y });
      setIsHovered(true);
    }
  };

  const handleHeroMouseLeave = () => {
    setMousePos(null);
    setIsHovered(false);
  };

  const orbitalTimelineData: TimelineItem[] = [
    {
      id: 1,
      title: "Concept Academy",
      date: "Theory & Curriculum",
      content: "6 modules covering digital logic, number systems, instruction formats, memory, and pipelining.",
      category: "Academy",
      icon: BookOpen,
      relatedIds: [2, 5],
      status: "completed",
      energy: 95,
      actionLabel: "Enter Academy",
      onAction: () => navigateTo('learn')
    },
    {
      id: 2,
      title: "3D Component Explorer",
      date: "Hardware Lab",
      content: "15 interactive 3D WebGL chips: DIP packages, pinouts, and internal logic blocks.",
      category: "Hardware",
      icon: Layers,
      relatedIds: [1, 3],
      status: "completed",
      energy: 90,
      actionLabel: "Explore in 3D",
      onAction: () => navigateTo('learn')
    },
    {
      id: 3,
      title: "Basic Simulator",
      date: "Guided Datapath",
      content: "Step-by-step T-state (T0-T4) micro-operations on an 8-bit Harvard CPU with animated bus transfers.",
      category: "Simulator",
      icon: PlayCircle,
      relatedIds: [2, 4],
      status: "in-progress",
      energy: 85,
      actionLabel: "Launch Simulator",
      onAction: () => navigateTo('basic-simulator')
    },
    {
      id: 4,
      title: "Advanced Workstation",
      date: "Assembly IDE",
      content: "Assembly editor with live bytecode assembling, syntax highlighting, breakpoints, and memory dumps.",
      category: "Workstation",
      icon: Sliders,
      relatedIds: [3, 5],
      status: "in-progress",
      energy: 80,
      actionLabel: "Open Workstation",
      onAction: () => navigateTo('advanced-simulator')
    },
    {
      id: 5,
      title: "Knowledge Check",
      date: "Assessment Centre",
      content: "36 technical challenges: MCQs, assembly output prediction, RTL tracing, and cache diagnostics.",
      category: "Assessment",
      icon: Target,
      relatedIds: [1, 4],
      status: "completed",
      energy: 100,
      actionLabel: "Start Assessment",
      onAction: () => navigateTo('knowledge-check')
    }
  ];

  const basicFeatures = [
    "Guided experiment walkthroughs",
    "Interactive Harvard datapath with animated buses",
    "Step-by-step T-state (T0–T4) micro-operations",
    "Before / During / After hardware state explanations",
    "Real-time ALU flags (Z, C, N, V) and register monitoring"
  ];

  const advancedFeatures = [
    "Freeform assembly programming environment",
    "Real-time two-pass assembler with bytecode generation",
    "Breakpoint debugging and variable clock frequencies",
    "Direct 256-byte Data RAM hex editor and memory dumps",
    "Cycle metrics, opcode decoder, and instruction tracing"
  ];

  return (
    <div className="space-y-10 py-2 text-slate-100">
      {/* 1. MINIMALIST HERO WITH BLENDED CPU ANIMATION */}
      <div
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 sm:p-10 shadow-md relative overflow-hidden"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: Clean Minimalist Branding & Compact CTAs */}
          <div className="lg:col-span-7 space-y-3.5">
            <h1
              className="text-4xl xs:text-5xl sm:text-7xl lg:text-8xl font-black tracking-tight leading-none select-none dark-metallic-text inline-block"
              style={{
                '--mouse-sheen-shift': mousePos ? `${(mousePos.x - 50) * 1.8}%` : '0%',
                '--metallic-angle': mousePos ? `${90 + (mousePos.y - 50) * 0.4}deg` : '90deg',
              } as React.CSSProperties}
            >
              CoreLab
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl font-normal">
              Interactive 8-bit Computer Organisation laboratory and CPU micro-architecture simulator.
            </p>

            {/* Compact, Sleek Action Buttons (2x2 Grid on Mobile, Flex on Desktop) */}
            <div className="pt-2 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                onClick={() => navigateTo('learn')}
                className="min-w-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 bg-slate-100 hover:bg-white text-slate-950 font-bold text-xs rounded-lg transition-all shadow-sm cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Learn</span>
              </button>

              <button
                onClick={() => navigateTo('basic-simulator')}
                className="min-w-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 bg-[#18202F] hover:bg-[#222E42] text-slate-200 border border-slate-700/80 font-medium text-xs rounded-lg transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span className="truncate">Basic Simulator</span>
              </button>

              <button
                onClick={() => navigateTo('advanced-simulator')}
                className="min-w-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 bg-[#18202F] hover:bg-[#222E42] text-slate-200 border border-slate-700/80 font-medium text-xs rounded-lg transition-colors cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span className="truncate">Advanced Workstation</span>
              </button>

              <button
                onClick={() => navigateTo('knowledge-check')}
                className="min-w-0 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-2 bg-[#18202F] hover:bg-[#222E42] text-slate-200 border border-slate-700/80 font-medium text-xs rounded-lg transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                <span className="truncate">Knowledge Check</span>
              </button>
            </div>
          </div>

          {/* Right Column: Seamlessly Blended CPU Animation */}
          <div className="lg:col-span-5 flex items-center justify-center overflow-hidden w-full max-w-full">
            <CpuArchitecture
              text="CoreLab"
              className="w-full max-w-[240px] xs:max-w-[280px] sm:max-w-[420px] max-h-[140px] xs:max-h-[160px] sm:max-h-none h-auto text-slate-700/80 cursor-pointer"
              mousePos={mousePos}
              isHovered={isHovered}
            />
          </div>
        </div>

        {/* Minimal Specs Summary Line - Responsive Grid on Mobile */}
        <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-[#1F2937] grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-between gap-2 sm:gap-x-6 text-[11px] sm:text-xs font-mono text-slate-400">
          <div><span className="text-slate-500">Arch:</span> <span className="text-slate-200 font-semibold">8-Bit Harvard</span></div>
          <div><span className="text-slate-500">RAM/ROM:</span> <span className="text-slate-200 font-semibold">256 Bytes</span></div>
          <div><span className="text-slate-500">Lessons:</span> <span className="text-slate-200 font-semibold">6 Mods · 57 Lsns</span></div>
          <div><span className="text-slate-500">Hardware:</span> <span className="text-slate-200 font-semibold">15 3D Chips</span></div>
        </div>
      </div>

      {/* 2. PLATFORM ENVIRONMENTS (INTERACTIVE ORBITAL TIMELINE) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-100">
              Platform Workspaces
            </h2>
            <p className="text-xs text-slate-400">
              Click any node on the orbit to inspect or launch an environment.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            5 Interactive Workspaces
          </span>
        </div>

        <RadialOrbitalTimeline timelineData={orbitalTimelineData} />
      </div>

      {/* 3. BASIC VS ADVANCED SIMULATOR COMPARISON */}
      <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
        <div>
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            Architecture Laboratories
          </span>
          <h2 className="text-lg sm:text-xl font-bold text-slate-100 mt-1">
            Choose Your Simulation Experience
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            CoreLab provides two purpose-built environments depending on your learning goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Basic Simulator Card */}
          <div className="bg-[#18202F]/80 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-5 h-5 text-slate-300" />
                  <h3 className="font-bold text-base text-slate-100">Basic Simulator</h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Guided Learning
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ideal for introductory Computer Organisation students learning how the CPU datapath functions.
              </p>

              <ul className="space-y-2 pt-1">
                {basicFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => navigateTo('basic-simulator')}
              className="w-full py-2 bg-slate-100 hover:bg-white text-slate-950 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <span>Launch Basic Simulator</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Advanced Workstation Card */}
          <div className="bg-[#18202F]/80 border border-slate-700/80 rounded-xl p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-slate-300" />
                  <h3 className="font-bold text-base text-slate-100">Advanced Workstation</h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Assembly IDE
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                For independent experimentation, assembly programming, and microarchitecture debugging.
              </p>

              <ul className="space-y-2 pt-1">
                {advancedFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                    <Check className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => navigateTo('advanced-simulator')}
              className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-600 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Launch Advanced Workstation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
