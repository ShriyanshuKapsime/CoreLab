import type { TourConfig } from '../types/tour.types';

export const BASIC_SIMULATOR_TOUR: TourConfig = {
  id: 'basic-simulator',
  title: 'Basic Simulator Walkthrough',
  subtitle: 'Guided Harvard CPU Simulation',
  steps: [
    {
      target: '[data-tour="program-selector"]',
      title: 'Predefined Experiment Programs',
      content:
        'Select from curated educational programs demonstrating arithmetic, looping, memory stores, bitwise masking, and branch conditions in Harvard ROM.',
      placement: 'bottom',
      badge: 'Program Loader',
    },
    {
      target: '[data-tour="execution-mode"]',
      title: 'Instruction vs. Micro-Step Clocking',
      content:
        'Switch between full Instruction-Step mode and single clock-pulse Micro-Step mode (T0 Fetch, T1 Decode, T2 Execute, T3 Memory, T4 Write-back).',
      placement: 'bottom',
      badge: 'Execution Mode',
    },
    {
      target: '[data-tour="execution-controls"]',
      title: 'Execution Stepper & Autoplay',
      content:
        'Step forward through clock cycles, reverse-step back to historical states, or autoplay at variable frequencies (0.5x to 2x).',
      placement: 'bottom',
      badge: 'Controls',
    },
    {
      target: '[data-tour="cpu-datapath"]',
      title: 'Interactive CPU Datapath & Buses',
      content:
        'Observe real-time bus gating on the 8-bit central internal data bus. Active chips glow green while data transfers animate across lines.',
      placement: 'right',
      badge: 'Datapath',
    },
    {
      target: '[data-tour="registers-panel"]',
      title: 'Register File & ALU Status Flags',
      content:
        'Inspect 8-bit registers (PC, IR, ACC, R0–R3, MAR, MDR) in hex and decimal, alongside ALU status condition flags (Zero, Carry, Negative, Overflow).',
      placement: 'left',
      badge: 'Registers & Flags',
    },
    {
      target: '[data-tour="execution-explainer"]',
      title: 'Educational Execution Explainer',
      content:
        'Review formal Register Transfer Notation (RTL), active control signals, and before/during/after state differentials for every micro-operation.',
      placement: 'top',
      badge: 'RTL Micro-Ops',
    },
  ],
};

export const ADVANCED_SIMULATOR_TOUR: TourConfig = {
  id: 'advanced-simulator',
  title: 'Advanced Workstation Tour',
  subtitle: 'Assembly IDE & Microarchitecture Lab',
  steps: [
    {
      target: '[data-tour="assembly-editor"]',
      title: 'Two-Pass Assembly IDE',
      content:
        'Write or edit Harvard 8-bit assembly code with real-time syntax highlighting, label jump targets, and intelligent instruction autocomplete.',
      placement: 'right',
      badge: 'Assembly IDE',
    },
    {
      target: '[data-tour="assemble-button"]',
      title: 'Two-Pass Assembler & ROM Loader',
      content:
        'Click Assemble (Ctrl+Enter) to resolve labels, generate binary opcodes, and load contiguous machine code into Harvard Program ROM.',
      placement: 'bottom',
      badge: 'Assembler',
    },
    {
      target: '[data-tour="advanced-toolbar"]',
      title: 'Simulation & Debug Toolbar',
      content:
        'Execute step-by-step, run continuous autoplay, step backwards with state undo stacks, and monitor live clock cycle counters.',
      placement: 'bottom',
      badge: 'Execution Bar',
    },
    {
      target: '[data-tour="advanced-datapath"]',
      title: 'Dynamic Hardware Bus Architecture',
      content:
        'The interactive Harvard datapath updates synchronously with your assembled code, showing active registers, multiplexers, and ALU states.',
      placement: 'left',
      badge: 'Datapath',
    },
    {
      target: '[data-tour="advanced-inspectors"]',
      title: 'Registers, 256B RAM & Watchpoints',
      content:
        'Switch between live register views, inspect the 256-byte Data RAM memory matrix with hex editing, and set variable memory watchpoints.',
      placement: 'top',
      badge: 'Inspectors',
    },
    {
      target: '[data-tour="advanced-tabs"]',
      title: 'Pipeline Lab & Instruction Trace',
      content:
        'Switch views to the 5-Stage RISC Pipeline Lab or the Cycle-by-Cycle Execution Trace history for comprehensive microarchitecture analysis.',
      placement: 'bottom',
      badge: 'Major Views',
    },
  ],
};

export const PIPELINE_LAB_TOUR: TourConfig = {
  id: 'pipeline-lab',
  title: '5-Stage Pipeline Lab Tour',
  subtitle: 'Instruction Pipelining & Hazard Unit',
  steps: [
    {
      target: '[data-tour="pipeline-stages"]',
      title: 'Classic 5-Stage RISC Pipeline',
      content:
        'Simulate concurrent instruction execution across IF (Fetch), ID (Decode), EX (Execute), MEM (Memory Access), and WB (Write-Back) stages.',
      placement: 'bottom',
      badge: '5 Stages',
    },
    {
      target: '[data-tour="pipeline-hazards"]',
      title: 'Hazard Detection Unit',
      content:
        'Detect Read-After-Write (RAW) data dependencies, memory load-use delays, and control hazards triggered by branch instructions.',
      placement: 'bottom',
      badge: 'Hazards',
    },
    {
      target: '[data-tour="pipeline-stalls"]',
      title: 'Hardware Interlocks & Bubble Injection',
      content:
        'Observe automated stall cycles (hardware NOP bubbles) injected into pipeline latches when data hazards cannot be bypassed.',
      placement: 'bottom',
      badge: 'Stalls',
    },
    {
      target: '[data-tour="pipeline-forwarding"]',
      title: 'Data Forwarding & Bypassing',
      content:
        'Inspect EX-to-EX and MEM-to-EX bypass multiplexers that route computed results directly to subsequent dependent ALU instructions.',
      placement: 'top',
      badge: 'Bypassing',
    },
    {
      target: '[data-tour="pipeline-metrics"]',
      title: 'CPI & Pipeline Throughput Telemetry',
      content:
        'Track instruction completion throughput, clock cycles per instruction (CPI), stall penalty rates, and architectural speedup ratios.',
      placement: 'top',
      badge: 'Telemetry',
    },
  ],
};

export const EXECUTION_TRACE_TOUR: TourConfig = {
  id: 'execution-trace',
  title: 'Execution Trace & Statistics',
  subtitle: 'Cycle-by-Cycle Disassembly & Register Delta',
  steps: [
    {
      target: '[data-tour="trace-header"]',
      title: 'Cycle Disassembly Log',
      content:
        'Every executed instruction is chronologically logged with ROM address, opcode mnemonic, operand addressing mode, and machine hex bytes.',
      placement: 'bottom',
      badge: 'Disassembly Log',
    },
    {
      target: '[data-tour="trace-registers"]',
      title: 'Register Mutation Delta',
      content:
        'Inspect pre- and post-execution register state values across PC, Accumulator, and general-purpose registers R0 through R3.',
      placement: 'bottom',
      badge: 'State Delta',
    },
    {
      target: '[data-tour="trace-flags"]',
      title: 'Condition Code Flags History',
      content:
        'Track exactly which instructions asserted the Zero (Z), Carry (C), Negative (N), or Overflow (V) status condition flags.',
      placement: 'top',
      badge: 'Flags History',
    },
    {
      target: '[data-tour="trace-export"]',
      title: 'Trace Search & Export',
      content:
        'Filter specific instructions, inspect memory dump addresses, and copy or export trace histories for academic verification.',
      placement: 'top',
      badge: 'Analysis',
    },
  ],
};

export const LEARN_LANDING_TOUR: TourConfig = {
  id: 'learn-landing',
  title: 'Learn Hub Curriculum Tour',
  subtitle: 'Textbook-Rigorous Computer Architecture',
  steps: [
    {
      target: '[data-tour="learn-header"]',
      title: 'Curriculum & Progress Overview',
      content:
        'Track your overall learning progress across digital logic, CPU datapath fundamentals, memory hierarchies, and RISC pipelining.',
      placement: 'bottom',
      badge: 'Curriculum Hub',
    },
    {
      target: '[data-tour="track-academy"]',
      title: 'Track 01: Concept Academy',
      content:
        'Textbook-structured academic curriculum covering 6 core modules and 57 lessons, complete with worked problems and interactive circuit demos.',
      placement: 'bottom',
      badge: 'Theory Track',
    },
    {
      target: '[data-tour="track-explorer"]',
      title: 'Track 02: 3D Component Explorer',
      content:
        'Explore 15 functional hardware units of the CPU in 360-degree interactive WebGL 3D with integrated circuit pinouts and package specs.',
      placement: 'bottom',
      badge: 'Hardware Track',
    },
    {
      target: '[data-tour="syllabus-grid"]',
      title: 'Syllabus & Module Navigation',
      content:
        'Access self-paced modules ranging from beginner binary logic to advanced superscalar execution and pipeline hazard resolution.',
      placement: 'top',
      badge: 'Syllabus',
    },
  ],
};

export const CONCEPT_ACADEMY_TOUR: TourConfig = {
  id: 'concept-academy',
  title: 'Concept Academy Lesson Tour',
  subtitle: 'Interactive Theory, Labs & Worked Problems',
  steps: [
    {
      target: '[data-tour="academy-sidebar-nav"]',
      title: 'Curriculum Navigation Sidebar',
      content:
        'Browse through all 6 modules and 57 lessons. Filter by topic, check completion checkmarks, and quickly resume where you left off.',
      placement: 'right',
      badge: 'Curriculum',
    },
    {
      target: '[data-tour="lesson-tabs"]',
      title: 'Multi-Perspective Lesson Sections',
      content:
        'Each lesson is divided into formal Theory & Concepts, Interactive Hardware Demos, Step-by-Step Worked Examples, and Knowledge Checks.',
      placement: 'bottom',
      badge: 'Lesson Modes',
    },
    {
      target: '[data-tour="lesson-content-area"]',
      title: 'Textbook Theory & Block Diagrams',
      content:
        'In-depth explanations with register transfer notation (RTL), hardware schematic diagrams, and university-level computer science foundations.',
      placement: 'bottom',
      badge: 'Theory',
    },
    {
      target: '[data-tour="lesson-bottom-nav"]',
      title: 'Progress Tracking & Navigation',
      content:
        'Mark lessons as complete to update your overall syllabus percentage and advance sequentially to the next lesson or module.',
      placement: 'top',
      badge: 'Progress',
    },
  ],
};

export const COMPONENT_EXPLORER_TOUR: TourConfig = {
  id: 'component-explorer',
  title: 'Component Explorer Tour',
  subtitle: '360° Interactive 3D Hardware Laboratory',
  steps: [
    {
      target: '[data-tour="explorer-nav"]',
      title: 'Functional Hardware Categories',
      content:
        'Filter 15 CPU functional units across Arithmetic Logic Units, Dedicated Registers, Memory & Subsystems, and Central Data Buses.',
      placement: 'bottom',
      badge: 'Filter Strip',
    },
    {
      target: '[data-tour="explorer-grid"]',
      title: 'Component Catalog & Specifications',
      content:
        'Review standard integrated circuit designations (e.g. IC 74LS181 ALU, IC 74LS377 Register File, IC 6116 SRAM) and physical package outlines.',
      placement: 'bottom',
      badge: 'IC Catalog',
    },
    {
      target: '[data-tour="explorer-3d-hint"]',
      title: 'Interactive 3D WebGL Orbit Controls',
      content:
        'Click on any component to launch its detailed 3D viewer. Click and drag to orbit in 360°, scroll to zoom, and inspect pinouts.',
      placement: 'top',
      badge: '3D Orbit Lab',
    },
  ],
};

export const KNOWLEDGE_CHECK_TOUR: TourConfig = {
  id: 'knowledge-check',
  title: 'Knowledge Check Tour',
  subtitle: 'Adaptive Quizzes & Architecture Mastery',
  steps: [
    {
      target: '[data-tour="quiz-presets"]',
      title: 'Topic Modules & Presets',
      content:
        'Choose focused diagnostic quizzes on CPU Fundamentals, Datapath & RTL, Instruction Encoding, Memory Systems, or Pipeline Hazards.',
      placement: 'bottom',
      badge: 'Quiz Presets',
    },
    {
      target: '[data-tour="quiz-controls"]',
      title: 'Difficulty Tiers & Question Length',
      content:
        'Customize your test session by difficulty (Beginner, Intermediate, Advanced) and choose standard 5, 10, or 15-question sets.',
      placement: 'bottom',
      badge: 'Configuration',
    },
    {
      target: '[data-tour="quiz-stats"]',
      title: 'Diagnostic Mastery Telemetry',
      content:
        'Track your accuracy percentage, completed quiz sessions, streak count, and individual topic mastery across all architecture domains.',
      placement: 'top',
      badge: 'Telemetry',
    },
  ],
};

export const ALL_TOUR_CONFIGS: Record<string, TourConfig> = {
  'basic-simulator': BASIC_SIMULATOR_TOUR,
  'advanced-simulator': ADVANCED_SIMULATOR_TOUR,
  'pipeline-lab': PIPELINE_LAB_TOUR,
  'execution-trace': EXECUTION_TRACE_TOUR,
  'learn-landing': LEARN_LANDING_TOUR,
  'concept-academy': CONCEPT_ACADEMY_TOUR,
  'component-explorer': COMPONENT_EXPLORER_TOUR,
  'knowledge-check': KNOWLEDGE_CHECK_TOUR,
};
