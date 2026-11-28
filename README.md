# CoreLab: Interactive Computer Organisation & Architecture Platform

CoreLab is an interactive 8-bit Computer Organisation and Architecture (COA) educational platform and CPU micro-architecture simulator. It bridges the gap between abstract textbook theory and silicon hardware implementation by coupling interactive 3D WebGL integrated circuit models, animated bus topologies, step-by-step clock sequencer micro-operations, an assembly programming workstation, and a textbook-aligned curriculum.

---

## Table of Contents

1. Overview and Core Philosophy
2. Architecture and Hardware Specifications
3. Platform Workspaces
   - Dashboard & Interactive Orbital Navigation
   - Concept Academy
   - 3D Component Explorer
   - Basic Simulator (Guided Datapath)
   - Advanced Workstation (Assembly IDE & Pipeline Lab)
   - Knowledge Check Assessment Centre
4. Instruction Set Architecture (ISA) Reference
5. Micro-Operations and Clock Timing (T-States)
6. Responsive Engineering & Smartphone Optimization
7. Contextual First-Time User Onboarding System
8. Technology Stack
9. Project Directory Structure
10. Getting Started and Local Setup
11. Testing and Verification
12. Academic Curriculum Alignment
13. License

---

## 1. Overview and Core Philosophy

In traditional computer science and engineering curricula, Computer Organisation is often taught through static 2D block diagrams and mathematical equations. Students struggle to visualize how individual control lines, tri-state bus transceivers, multiplexers, and logic gates coordinate to execute machine code instructions.

CoreLab solves this by providing:

- A deterministic 8-bit Harvard CPU simulation engine running in real time.
- Direct visualization of data flow across internal, address, data, and instruction buses.
- Step-by-step T-state micro-operation transitions from clock cycle T0 to T4.
- High-fidelity 3D WebGL models of physical integrated circuits (74LS series logic, SRAM, EPROM).
- A freeform assembly IDE with a two-pass assembler and live bytecode generation.
- Complete responsiveness across desktop workstations and mobile smartphones.

---

## 2. Architecture and Hardware Specifications

CoreLab models a deterministic 8-bit Harvard RISC/CISC hybrid processor with separate program and data address spaces.

### Architectural Parameters

- Data Word Width: 8 bits (0x00 to 0xFF, unsigned 0 to 255, signed two's complement -128 to +127).
- Address Bus Width: 8 bits (256 addressable locations).
- Instruction Memory (Program ROM): 256 Bytes, isolated physical space (IC 2716 EPROM model).
- Data Memory (Data RAM): 256 Bytes, isolated physical space (IC 6116 Static CMOS RAM model).
- Register File: 8-bit general-purpose registers (R0, R1, R2, R3) and dedicated Accumulator (ACC).
- Execution Registers: Program Counter (PC), Instruction Register (IR), Memory Address Register (MAR), Memory Data Register (MDR).
- Arithmetic Logic Unit (ALU): Based on the Texas Instruments SN74LS181 bit-slice architecture. Supports addition, subtraction, increment, decrement, and bitwise operations (AND, OR, XOR, NOT).
- Status Condition Flags:
  - Zero (Z): Set when the result of an arithmetic or logical operation is 0.
  - Carry (C): Set on unsigned overflow during addition, or borrow during subtraction.
  - Negative (N): Direct tap of bit 7 (Most Significant Bit / sign bit).
  - Overflow (V): Set on signed two's complement overflow.
- Bus Architecture:
  - 8-bit Central Internal Data Bus [7:0] with tri-state gating.
  - Dedicated External Address Bus [7:0].
  - Dedicated External Memory Data Bus [7:0].
  - Dedicated Instruction Memory Bus [7:0].
- Clock Sequencer: Multi-phase timing generator dividing every instruction cycle into up to 5 deterministic T-states (T0 to T4).

---

## 3. Platform Workspaces

### Dashboard & Interactive Orbital Navigation

The central landing page provides a dark metallic hero dashboard with high-level system specifications and platform telemetry.

Features:
- Minimalist hero with brushed steel typography and an animated silicon die visualization.
- Interactive Orbital Timeline: A circular physics-based workspace navigator that scales dynamically across screen sizes.
- Quick navigation shortcuts to each core platform environment.
- Summary metrics tracking total curriculum progress, memory capacity, and functional units.

### Concept Academy

A textbook-structured academic curriculum composed of 6 modules and 57 lessons covering computer engineering from fundamental logic to advanced pipelining.

Curriculum Modules:
- Module 01: Computer Fundamentals (Stored-program concept, Von Neumann vs. Harvard architecture, functional units).
- Module 02: Number Systems and Computer Arithmetic (Binary, hexadecimal, signed two's complement arithmetic, carry generation, ALU flags).
- Module 03: CPU Architecture and Datapath (Register transfer notation, internal bus gating, multiplexer routing, micro-sequencer design).
- Module 04: Machine Instructions and Assembly Language (Instruction encoding, opcode bitfields, addressing modes, assembly programming).
- Module 05: Memory and I/O Organisation (Memory hierarchy, SRAM vs. DRAM, cache mapping architectures, bus interfacing).
- Module 06: Instruction Execution and Pipelining (5-stage RISC pipelines, structural, data, and control hazards, branch prediction).

Interactive Hardware Demos:
- 8-Bit Binary and Two's Complement Converter.
- Logic Gate and Truth Table Simulator.
- Memory Hierarchy and Cache Mapping Visualizer.
- Pipeline Hazard and Forwarding Visualizer.
- Clock Frequency and Performance Calculator.

### 3D Component Explorer

An interactive hardware catalog rendering 15 CPU functional units in 360-degree WebGL 3D.

Supported Components:
1. Arithmetic Logic Unit (SN74LS181 cascaded core).
2. Accumulator Register (IC 74LS377 latch).
3. General Purpose Registers (R0, R1, R2, R3).
4. Program Counter (IC 74LS193 binary counter).
5. Instruction Register (IC 74LS374 octal D latch).
6. Memory Address Register (IC 74LS374 address latch).
7. Memory Data Register (IC 74LS245 bi-directional transceiver).
8. 256-Byte Data RAM (IC 6116 Static CMOS RAM).
9. Instruction Memory (Intel 2716 UV-erasable EPROM).
10. Control Unit & Micro-Sequencer PLA matrix.
11. 8-Bit Central Internal Data Bus backplane.
12. Status Flags Condition Register (IC 74LS74 flip-flops).
13. Multiplexers (MUX A and MUX B).
14. Instruction Bus Interconnect.
15. Address Bus Interconnect.

Interactive Capabilities:
- Full 360-degree touch and mouse dragging rotation with pointer capture.
- Zoom in and zoom out controls with perspective depth.
- View angle presets: Isometric 3D, Top-Down Pinout, and Side Profile.
- Silicon chip specifications: logic family, operating voltage, typical propagation delay, pin count, and gate density.
- Architectural classification notes distinguishing logical CPU registers from physical dual in-line package (DIP) ICs.

### Basic Simulator (Guided Datapath)

A visual simulation workbench for students exploring single-instruction CPU mechanics.

Features:
- Schematic Datapath Diagram: Live SVG rendering displaying all functional blocks, animated signal paths, and data packet values.
- Dual Stepping Modes:
  - Instruction-Step: Executes the full Fetch-Decode-Execute cycle in one step.
  - Micro-Step (T-State): Advances through individual clock pulses (T0 -> T1 -> T2 -> T3 -> T4), highlighting asserted control lines at each state.
- Live Formula Display: Real-time math evaluation rendered inside the ALU (e.g., "18 + 24 = 42").
- Time-Travel Execution History: Step backwards through CPU states to inspect past cycles without resetting the simulation.
- Predefined Guided Experiments: Addition, Subtraction with borrow, Multiplication via repeated addition, Memory Store/Load loops, Array Summation, and Factorial calculation.
- Tabbed Supporting Workbench:
  - Inspector: Dynamic breakdown of the clicked chip or register.
  - Register File: Live decimal, hexadecimal, and 8-bit binary LED bitfields.
  - Data RAM: 256-byte hex dump matrix (16x16) and interactive card grid with cell editing.
  - Machine Code: Live disassembly view mapping instructions to memory addresses.
  - Explainer: Structured educational explanations outlining Before, During, and After hardware states.
- Smartphone Landscape Lab: Allows phone users to expand the datapath into a 90-degree landscape view to inspect every bus connection across the full screen.

### Advanced Workstation (Assembly IDE & Pipeline Lab)

A professional environment designed for custom assembly development, debugging, and pipelining experiments.

Features:
- Two-Pass Assembler: Parses custom assembly text into binary bytecode and Harvard ROM instructions in real time.
- Syntax-Highlighted Editor: Real-time token highlighting for opcodes, registers, immediate constants, RAM pointers, and labels.
- Intelligent Autocomplete: In-editor suggestions for all valid opcodes, registers, and user-defined jump labels.
- Breakpoints and Watchpoints: Pause execution on specified ROM addresses or when register/RAM values change.
- Disassembly & Machine Code Modal: Detailed breakdown of opcodes, addressing modes, hex bytes, and 8-bit binary bitfields.
- 5-Stage RISC Pipeline Laboratory:
  - Visual simulation of IF (Instruction Fetch), ID (Instruction Decode), EX (Execute), MEM (Memory Access), and WB (Write-Back) stages.
  - Cycle-by-cycle clock progression.
  - Real-time hazard detection (Read-After-Write data hazards, load-use delays, control hazards on conditional branches).
  - Data forwarding unit visualization.

### Knowledge Check Assessment Centre

An assessment suite for validating conceptual mastery and diagnostic skills.

Features:
- 36 Curriculum-Aligned Questions spanning all 6 COA modules.
- Multiple Assessment Modes:
  - Comprehensive Exam (18 questions covering all topics).
  - Quick Diagnostic Check (6 questions).
  - Topic-Focused Assessments.
- Question Formats:
  - Multiple Choice Theory Questions.
  - Assembly Output Prediction.
  - Register Transfer Notation (RTL) Micro-Operation Tracing.
  - Cache Address Diagnostics (Tag, Index, Offset bit calculations).
  - Pipeline Hazard Identification.
- Test Instrumentation: Countdown timer, question flagging, jump matrix, instant feedback toggle, and detailed pedagogical explanations.
- Analytics & History: Accuracy tracking by topic, time spent, and historical score records saved locally.

---

## 4. Instruction Set Architecture (ISA) Reference

CoreLab implements a rich 8-bit instruction set supporting register-to-register, immediate, and direct memory addressing.

| Opcode | Mnemonic | Operands | Description | Addressing Modes | Flags Affected |
|---|---|---|---|---|---|
| 0x01 | MOV | dest, src | Transfer data into register | Immediate, Register | None |
| 0x02 | LOAD | dest, [addr] | Read byte from RAM address into register | Direct RAM, Register Indirect | None |
| 0x03 | STORE | [addr], src | Write register byte into RAM address | Direct RAM, Register Indirect | None |
| 0x04 | ADD | dest, src | Add source to destination register | Register, Immediate | Z, C, N, V |
| 0x05 | SUB | dest, src | Subtract source from destination register | Register, Immediate | Z, C, N, V |
| 0x06 | INC | dest | Increment destination register by 1 | Register | Z, C, N, V |
| 0x07 | DEC | dest | Decrement destination register by 1 | Register | Z, C, N, V |
| 0x08 | AND | dest, src | Bitwise logical AND | Register, Immediate | Z, N |
| 0x09 | OR | dest, src | Bitwise logical OR | Register, Immediate | Z, N |
| 0x0A | XOR | dest, src | Bitwise logical XOR | Register, Immediate | Z, N |
| 0x0B | NOT | dest | Bitwise one's complement inversion | Register | Z, N |
| 0x0C | JMP | target | Unconditional branch to ROM address | Direct ROM, Label | None |
| 0x0D | JZ | target | Conditional branch if Zero flag is SET (Z=1) | Direct ROM, Label | None |
| 0x0E | JNZ | target | Conditional branch if Zero flag is CLEAR (Z=0) | Direct ROM, Label | None |
| 0x0F | HALT | None | Halt CPU clock pulse sequencer | Implied | None |

---

## 5. Micro-Operations and Clock Timing (T-States)

Instructions execute across discrete clock states generated by the Control Unit ring counter:

1. T0 (FETCH Stage):
   - Program Counter (PC) value is gated onto the Instruction Address Bus.
   - Program ROM reads the instruction byte at address PC.
   - Byte is latched into the Instruction Register (IR).
   - Program Counter increments: PC <- PC + 1.

2. T1 (DECODE Stage):
   - Opcode field in IR is decoded by the Control Unit PLA.
   - Addressing mode is determined.
   - Operands are evaluated and operand buses configured.

3. T2 (EXECUTE Stage):
   - ALU operation is executed (if arithmetic/logic instruction).
   - MUX A and MUX B route register values to ALU inputs.
   - Status condition flags (Z, C, N, V) are evaluated and latched.
   - Or branch condition is evaluated (if jump instruction).

4. T3 (MEMORY Stage):
   - Active only for memory-referencing instructions (LOAD, STORE).
   - Target address is latched into Memory Address Register (MAR).
   - Memory Data Register (MDR) reads from or writes to Data RAM (IC 6116).

5. T4 (WRITE-BACK Stage):
   - Result from ALU, MDR, or immediate field is gated onto the internal data bus.
   - Value is latched into the destination register (ACC, R0, R1, R2, or R3).
   - Instruction cycle terminates; sequencer resets to T0.

---

## 6. Responsive Engineering & Smartphone Optimization

CoreLab is built from the ground up to support desktop monitors, laptops, tablets, and smartphones down to 320px screen widths (iPhone SE, Galaxy S-series).

Key Mobile Optimizations:
- Navigation: Collapsible mobile navigation drawer with touch targets and active state indicators.
- Dashboard Hero: 2x2 symmetric button grid on smartphones, preventing multi-row layout clipping.
- Compact Circuit Graphic: Scaled SVG die graphics preventing vertical page distortion.
- 3D Model Interaction: Touch-action disabled (`touch-none`) on WebGL canvases to prevent background scrolling, combined with pointer capture and native touch listeners for 360-degree touch rotation.
- Datapath Landscape Mode:
  - Normal card view preserves minimum readable width (`min-w-[580px]`) with smooth touch scrolling and swipe indicators.
  - Dedicated "Landscape Lab" expansion button.
  - Dedicated 90-degree rotate button (`rotate-90 scale-[1.35]`) allowing portrait phone users to view the entire datapath lengthways across their screen.
- Compact Execution Controls: Reorganized into 2 neat rows on mobile, reducing control height from 180px down to ~75px.
- Memory Hex Dump Matrix: Horizontal touch scrolling (`overflow-x-auto`) preserving standard 16-column layout without column crushing.
- Zero Technical Loss: All reductions on mobile omit only redundant decorative spacing, preserving 100% of simulator features and technical data.
- Desktop Preservation: All mobile styles use Tailwind responsive modifiers (`sm:`, `md:`, `lg:`), leaving the laptop and desktop layout completely unchanged.

---

## 7. Contextual First-Time User Onboarding System

CoreLab includes an interactive, step-by-step onboarding engine designed to introduce first-time students and engineers to each workstation environment without cognitive overload.

Key Capabilities:
- Single Reusable Tour Engine: Built on Zustand with auto-recalculating SVG spotlight cutouts (`<mask />`), smooth backdrop dimming, and collision-aware tooltips.
- Page-Specific Educational Guidance:
  - Basic Simulator: Guided tour covering program presets, T-state stepping, datapath bus schematics, and execution state diffs.
  - Advanced Simulator: Guided tour through assembly editing, bytecode disassembly, hardware execution controls, and register inspection.
  - 5-Stage Pipeline Lab: Visual tour explaining clock pulses, structural/data hazards, forwarding multiplexers, and CPI analytics.
  - Execution Trace: Guide covering step timelines, register history snapshots, ALU condition flags, and trace export.
  - Learn Hub: Overview of the 6-module curriculum, 57 academic lessons, and 3D WebGL hardware explorer.
  - Concept Academy: Lesson walkthrough covering theory tabs, interactive circuit demos, worked problems, and progress checkpoints.
  - Component Explorer: Inspection guide for 360-degree WebGL chip orbit controls, IC specifications, and DIP pinout mapping.
  - Knowledge Check Hub: Assessment walkthrough covering difficulty sprints, module-wise mastery presets, and diagnostic telemetry.
- Dashboard Exemption: As designed, the central landing dashboard does not show an onboarding tour to preserve its clean workstation aesthetic.
- First-Visit Automation & Replay: Automatically triggers on first visit using persistent `localStorage` records (`corelab_completed_tours_v1`). Users can restart any tour at any time via compact "Take a Tour" replay buttons on each page.
- Mobile Adaptation: On mobile viewports, tooltips dynamically dock to the top or bottom half of the screen opposite the target element, ensuring spotlighted components remain visible.
- Keyboard Accessible: Full keyboard navigation supporting `ArrowRight`/`Enter` (Next), `ArrowLeft` (Back), and `Escape` (Skip/Dismiss).

---

## 8. Technology Stack

- Language: TypeScript 5.8
- UI Framework: React 19
- Build Tool: Vite 8 with Rolldown bundler
- Styling: Tailwind CSS 4 with custom dark metallic slate and emerald themes
- 3D Graphics: Three.js (WebGL renderer, perspective cameras, directional lighting, procedural chip geometries)
- Iconography: Lucide React
- State Management: Zustand (Simulator store, Advanced simulator store, Assessment store, Learn curriculum store, Tour onboarding store)
- Unit & Integration Testing: Vitest

---

## 9. Project Directory Structure

```text
LearnCPU/
├── index.html                           # Entry HTML template
├── package.json                         # Project dependencies and npm scripts
├── tsconfig.json                        # TypeScript root configuration
├── vite.config.ts                       # Vite build configuration
├── tailwind.config.js                   # Tailwind styling configuration
├── src/
│   ├── main.tsx                         # React application entry point
│   ├── App.tsx                          # Top-level view router
│   ├── index.css                        # Global styles & dark metallic gradients
│   ├── components/
│   │   ├── 3d/
│   │   │   ├── Chip3DViewer.tsx         # Three.js 3D chip viewer (Touch & Pointer drag)
│   │   │   └── component3DRegistry.ts   # Procedural 3D model builders for all 15 ICs
│   │   ├── layout/
│   │   │   └── AppLayout.tsx            # Main layout wrapper with sticky navbar
│   │   ├── modals/
│   │   │   ├── Component3DInspectorModal.tsx # Full-featured 5-tab component inspector
│   │   │   └── InternalArchitectureView.tsx  # Gate-level and block schematic viewer
│   │   ├── navigation/
│   │   │   └── Navbar.tsx               # Responsive navbar with mobile drawer
│   │   └── ui/
│   │       ├── cpu-architecture.tsx     # Animated silicon chip die circuit SVG
│   │       ├── radial-orbital-timeline.tsx # Responsive orbital timeline navigator
│   │       ├── badge.tsx                # Reusable badge component
│   │       ├── button.tsx               # Reusable button component
│   │       └── card.tsx                 # Reusable card component
│   ├── cpu/
│   │   ├── alu/
│   │   │   └── ALU.ts                   # 74LS181 ALU simulation engine
│   │   ├── engine/
│   │   │   ├── CPUEngine.ts             # Core CPU execution engine & state manager
│   │   │   ├── ControlUnit.ts           # PLA micro-sequencer & T-state generator
│   │   │   ├── ExecutionHistory.ts      # Reverse time-travel snapshot stack
│   │   │   ├── explanationGenerator.ts  # Pedagogical hardware state explanation engine
│   │   │   └── componentInspectorData.ts# Detailed technical specifications database
│   │   ├── instructions/
│   │   │   ├── instructionSet.ts        # ISA definitions, opcodes, and operands
│   │   │   ├── machineCode.ts           # Machine code assembler and disassembler
│   │   │   └── parser.ts                # Two-pass assembly parser and validator
│   │   ├── memory/
│   │   │   └── Memory.ts                # 256-Byte isolated RAM and ROM models
│   │   ├── registers/
│   │   │   └── RegisterFile.ts          # General-purpose and execution registers
│   │   └── types/
│   │       ├── cpu.types.ts             # CPU snapshots, buses, components, registers
│   │       ├── event.types.ts           # Execution event telemetry types
│   │       └── instruction.types.ts     # Instruction syntax and operand types
│   ├── data/
│   │   ├── advancedSamples.ts           # Preset assembly programs for IDE
│   │   └── experiments.ts               # Guided experiments for Basic Simulator
│   ├── features/
│   │   ├── dashboard/
│   │   │   └── DashboardPage.tsx        # Central platform landing page
│   │   ├── basic-simulator/
│   │   │   ├── pages/
│   │   │   │   └── BasicSimulatorPage.tsx # Guided simulation page
│   │   │   └── components/
│   │   │       ├── CPUArchitectureView.tsx# Harvard datapath with Landscape Lab
│   │   │       ├── ExecutionControls.tsx  # Step, autoplay, mode, and speed controls
│   │   │       ├── SimulatorHeader.tsx    # Program selector and telemetry bar
│   │   │       ├── SupportingWorkbench.tsx# Tabbed workbench (Regs, RAM, History)
│   │   │       ├── MemoryPanel.tsx        # Data RAM hex dump matrix and card editor
│   │   │       ├── RegisterPanel.tsx      # Register file with 8-bit LED strips
│   │   │       ├── InstructionPanel.tsx   # Machine code and opcode viewer
│   │   │       ├── ExecutionHistoryPanel.tsx # Time-travel execution history
│   │   │       └── EducationalExplanationPanel.tsx # Before/During/After state diffs
│   │   ├── advanced-simulator/
│   │   │   ├── pages/
│   │   │   │   └── AdvancedSimulatorPage.tsx # Assembly IDE and pipeline workspace
│   │   │   └── components/
│   │   │       ├── AssemblyEditor.tsx     # Code editor with live syntax highlighting
│   │   │       ├── AdvancedToolbar.tsx    # Reverse stepping, breakpoints, speed
│   │   │       ├── AssembledCodeModal.tsx # Bitfield disassembly and bytecode modal
│   │   │       ├── PipelineLaboratory.tsx # 5-Stage RISC pipeline visualizer
│   │   │       ├── ExecutionTracePanel.tsx# Cycle and instruction metrics
│   │   │       └── AdvancedMemoryInspector.tsx # Advanced RAM explorer
│   │   ├── learn/
│   │   │   ├── pages/
│   │   │   │   ├── LearnLandingPage.tsx   # Curriculum tracks and module syllabus
│   │   │   │   ├── ConceptAcademyPage.tsx # Comprehensive theory lesson reader
│   │   │   │   └── ComponentExplorerPage.tsx # 3D hardware unit catalog
│   │   │   └── components/
│   │   │       └── academy/InteractiveDemos/ # Interactive circuit demos
│   │   ├── knowledge-check/
│   │   │   ├── KnowledgeCheckPage.tsx   # Assessment router view
│   │   │   └── components/
│   │   │       ├── KnowledgeCheckHub.tsx  # Exam configuration & analytics
│   │   │       ├── QuizSessionView.tsx    # Active challenge session & timer
│   │   │       └── QuizResultView.tsx     # Score breakdown & pedagogical review
│   │   └── onboarding/
│   │       ├── components/
│   │       │   ├── TourSpotlight.tsx      # SVG mask spotlight cutout
│   │       │   ├── TourTooltip.tsx        # Collision-aware responsive tooltip
│   │       │   ├── TourCompletionModal.tsx# Completion modal & restart action
│   │       │   ├── TourGuideOverlay.tsx   # Global portal overlay & keyboard shortcuts
│   │       │   └── TourReplayButton.tsx   # Workstation replay button
│   │       ├── data/
│   │       │   └── tourConfigs.ts         # Page-specific tour step configurations
│   │       ├── hooks/
│   │       │   └── usePageTour.ts         # Automatic first-visit trigger hook
│   │       ├── store/
│   │       │   └── tourStore.ts           # Zustand tour state machine & persistence
│   │       ├── tests/
│   │       │   └── tourStore.test.ts      # Automated tour suite tests
│   │       └── types/
│   │           └── tour.types.ts          # Tour steps, placement, and state types
│   └── store/
│       ├── simulatorStore.ts            # Basic simulator Zustand state
│       ├── advancedSimulatorStore.ts    # Advanced workstation Zustand state
│       ├── assessmentStore.ts           # Knowledge check Zustand state
│       └── learnStore.ts                # Curriculum progress Zustand state
```

---

## 10. Getting Started and Local Setup

### Prerequisites

- Node.js (version 18.0.0 or higher recommended)
- npm (version 9.0.0 or higher)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/ShriyanshuKapsime/CoreLab.git
   cd CoreLab
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your web browser and navigate to:
   ```text
   http://localhost:5173
   ```

### Building for Production

To compile TypeScript and build optimized static assets:

```bash
npm run build
```

The production bundle will be generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

---

## 11. Testing and Verification

CoreLab includes a comprehensive test suite powered by Vitest, verifying the CPU execution engine, two-pass assembler, machine code generation, component inspector data, curriculum structures, and onboarding state machine.

To execute all tests:

```bash
npx vitest run
```

Current test suite coverage:
- `src/cpu/tests/cpu.test.ts`: Arithmetic, logic, branching, flags, memory read/write cycles.
- `src/cpu/tests/machineCode.test.ts`: Two-pass assembler, opcode resolution, and bytecode generation.
- `src/cpu/tests/experiments.test.ts`: Predefined experiment program validation.
- `src/cpu/tests/advancedSimulator.test.ts`: Reverse execution, breakpoints, and watchpoints.
- `src/cpu/tests/componentInspector.test.ts`: Hardware specifications and pinout assertions.
- `src/features/learn/tests/learnCurriculum.test.ts`: Curriculum modules, lessons, and demo mappings.
- `src/features/knowledge-check/tests/knowledgeCheck.test.ts`: Assessment questions, scoring, and analytics.
- `src/features/onboarding/tests/tourStore.test.ts`: Onboarding tour configuration integrity, dashboard exclusion, state transitions, step advancement, and localStorage persistence.

Result: 8 test files, 71 unit and integration tests passing with 0 failures.

---

## 12. Academic Curriculum Alignment

The curriculum, architecture, and terminology in CoreLab are aligned with recognized Computer Science and Electrical Engineering undergraduate standards:

- David A. Patterson & John L. Hennessy: *Computer Organization and Design: The Hardware/Software Interface*.
- William Stallings: *Computer Organization and Architecture: Designing for Performance*.
- David Money Harris & Sarah L. Harris: *Digital Design and Computer Architecture*.
- Texas Instruments TTL Logic Data Book (SN74LS181, SN74LS377, SN74LS245 series).

---

## 13. License

This project is licensed under the MIT License. See the LICENSE file for details.
