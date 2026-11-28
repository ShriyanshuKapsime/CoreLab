import React from 'react';
import type { ComponentId, CPUStateSnapshot } from '../../cpu/types/cpu.types';
import type { InstructionExecutionResult } from '../../cpu/types/event.types';
import type { Instruction } from '../../cpu/types/instruction.types';

interface InternalArchitectureViewProps {
  componentId: ComponentId;
  snapshot: CPUStateSnapshot;
  lastResult: InstructionExecutionResult | null;
  currentInstruction: Instruction | null;
}

export const InternalArchitectureView: React.FC<InternalArchitectureViewProps> = ({
  componentId,
}) => {

  switch (componentId) {
    case 'ALU':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#38BDF8] mb-1">
              Dual Cascaded 8-Bit Arithmetic Logic Unit (74LS181 Architecture)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Pure combinational logic core composed of parallel carry-lookahead arithmetic blocks, bitwise logic matrix, function select multiplexer, and condition flag detectors.
            </p>

            {/* Block Schematic */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">1. Operands Input Stage</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• <span className="text-[#34D399]">Input A [7:0]:</span> Primary operand from ACC or Register MUX</li>
                  <li>• <span className="text-[#34D399]">Input B [7:0]:</span> Secondary operand from Register File or Immediate Bus</li>
                  <li>• <span className="text-[#FBBF24]">Carry In (Cin):</span> Inverted for subtraction two's complement</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">2. Computational Cores</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• <span className="text-[#38BDF8]">8-Bit Adder / Subtractor:</span> Fast lookahead carry logic with A ± B</li>
                  <li>• <span className="text-[#34D399]">Bitwise Logic Matrix:</span> Parallel bit gates (AND, OR, XOR, NOT)</li>
                  <li>• <span className="text-[#FBBF24]">Output MUX:</span> Selects arithmetic or logic based on line M</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#A855F7] mb-1">3. Result & Status Output</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• <span className="text-[#34D399]">Result F [7:0]:</span> Driven onto internal bus to target register</li>
                  <li>• <span className="text-[#10B981]">Z Flag:</span> 8-input NOR gate detects if F == 0x00</li>
                  <li>• <span className="text-[#F59E0B]">C Flag:</span> Carry-out from bit 7 adder slice</li>
                  <li>• <span className="text-[#38BDF8]">N Flag:</span> Direct tap of MSB (F[7]) sign bit</li>
                  <li>• <span className="text-[#A855F7]">V Flag:</span> XOR of carry-into and carry-out of bit 7</li>
                </ul>
              </div>
            </div>

            <div className="mt-3 p-2.5 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[11px]">
              <span className="text-[#34D399] font-bold">Hardware Note:</span> In CoreLab, the custom 8-bit ALU combines arithmetic and bitwise logic into a single clock cycle. It is not a single 4-bit chip; it conceptually represents dual cascaded 74LS181 slices with 8-bit carry lookahead.
            </div>
          </div>
        </div>
      );

    case 'R0':
    case 'R1':
    case 'R2':
    case 'R3':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#34D399] mb-1">
              General-Purpose Register File Slice (IC 74LS377 Octal D Flip-Flops)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              The register file contains 4 independent 8-bit high-speed registers (R0–R3). Each register consists of eight edge-triggered master-slave D flip-flops with clock enable gating.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">Register Addressing & Decode</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• 2-to-4 Address Decoder selects 1 of 4 registers from instruction operand bits</li>
                  <li>• Write Strobe: Active only when <span className="text-[#34D399]">REG_WR</span> is asserted at T4 (WRITE-BACK)</li>
                  <li>• Read Strobe: Asserts <span className="text-[#FBBF24]">REG_OE</span> to place stored byte onto Internal Data Bus</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">Bit Cell Storage Architecture</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• 8× D Flip-Flops store bits b0 through b7 simultaneously</li>
                  <li>• Data Input D[7:0] tapped directly from Central Bus</li>
                  <li>• Output Q[7:0] buffered by three-state high-impedance drivers</li>
                </ul>
              </div>
            </div>

            <div className="mt-3 p-2.5 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[11px]">
              <span className="text-[#38BDF8] font-bold">Register Distinction:</span> General-purpose registers (R0–R3) are multi-use registers accessible directly by assembly programmer instructions. Special-purpose registers (PC, IR, MAR, MDR) are managed by the hardware sequencer.
            </div>
          </div>
        </div>
      );

    case 'ACC':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#38BDF8] mb-1">
              Accumulator Working Register (Direct ALU Loopback Coupling)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Dedicated primary working register wired directly into ALU Input Multiplexer A. It stores running calculations, loop indices, and accumulator arithmetic results.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">Direct ALU Coupling</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• Directly feeds ALU Input MUX A without passing through the central shared bus</li>
                  <li>• Prevents bus contention during simultaneous operand fetch and execute cycles</li>
                  <li>• Enables rapid accumulate operations (e.g. ACC = ACC + Operand)</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">Internal Control & Zero Detect</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• 8 Master-Slave D Flip-Flop latches</li>
                  <li>• Dedicated clear/reset line for fast zero initialization</li>
                  <li>• Output buffer driving central bus when ACC is source operand</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );

    case 'PC':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#10B981] mb-1">
              Program Counter Architecture (Synchronous Counter & Branch Multiplexer)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Specialized 8-bit pointer register that maintains program sequence by automatically incrementing during FETCH, or loading a target address during conditional or unconditional jumps.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">1. Sequential Mode (+1)</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  Internal incrementer adder adds 1 to PC on the trailing clock edge of T0 (FETCH). Next instruction is ready in ROM before execution begins.
                </p>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#FBBF24] mb-1">2. Parallel Branch Load</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  During JMP, JZ (if Z=1), or JNZ (if Z=0), the 2-to-1 Multiplexer switches to parallel load, latching the target address from instruction operand into PC.
                </p>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">3. Instruction Bus Driver</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  PC drives 8 address lines A[7:0] directly to Instruction ROM. In Harvard Architecture, PC never accesses Data RAM.
                </p>
              </div>
            </div>
          </div>
        </div>
      );

    case 'IR':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#38BDF8] mb-1">
              Instruction Register Architecture (Field Splitter & Latch)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Captures the machine instruction from Instruction ROM during FETCH (T0) and holds it stable across all subsequent execution phases.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#0284C7] mb-1">Opcode Field: Bits IR[7:4]</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• Connects directly to Opcode Decoder PLA inside Control Unit</li>
                  <li>• Identifies instruction type: MOV, ADD, SUB, LOAD, STORE, JMP, HALT</li>
                  <li>• Remains steady to prevent glitches during multi-cycle decoding</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#F59E0B] mb-1">Operand Field: Bits IR[3:0]</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• Encodes destination and source register addresses (R0–R3)</li>
                  <li>• Encodes addressing mode (Register, Immediate, Memory Direct, Indirect)</li>
                  <li>• Drives register selector lines and bus multiplexers</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );

    case 'MAR':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#F59E0B] mb-1">
              Memory Address Register (Unidirectional Address Bus Buffer)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Logical CPU register that latches a target memory address from the internal data bus and drives the external Data RAM Address Bus.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#F59E0B] mb-1">Address Bus Isolation</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• Latches address during EXECUTE stage of LOAD/STORE</li>
                  <li>• Keeps external RAM address lines steady during slow SRAM read/write access</li>
                  <li>• Prevents ongoing internal CPU register operations from corrupting RAM addresses</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">Harvard Separation</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• MAR only drives Data RAM (addresses 0x00 to 0xFF)</li>
                  <li>• Instruction ROM is driven exclusively by PC</li>
                  <li>• Allows simultaneous instruction fetch and memory data access</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );

    case 'MDR':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#38BDF8] mb-1">
              Memory Data Register (Bi-Directional Bus Transceiver)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Bidirectional buffer register that isolates the CPU internal bus from external Data RAM data lines, matching timing and driving high capacitance PCB traces.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">Read Direction (LOAD: RAM → CPU)</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• DIR control line set to IN</li>
                  <li>• Captures data from Data RAM output pins</li>
                  <li>• Latches data into MDR before routing to target register</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#F59E0B] mb-1">Write Direction (STORE: CPU → RAM)</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• DIR control line set to OUT</li>
                  <li>• Latches data from CPU source register onto MDR</li>
                  <li>• Drives external RAM data bus with high current while RAM_WE is pulsed</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );

    case 'RAM':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#34D399] mb-1">
              256-Byte Physical Static RAM Matrix (SRAM 256×8)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              True 256-byte static memory space (addresses 0x00 through 0xFF) organized as a 16×16 matrix of 8-bit memory words with row/column decoders, sense amplifiers, and chip control logic.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">Row & Column Decoders</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• High Nibble A[7:4] selects 1 of 16 Row Wordlines</li>
                  <li>• Low Nibble A[3:0] selects 1 of 16 Column Bitlines</li>
                  <li>• Selects exactly 1 of 256 physical byte storage cells</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">6T SRAM Storage Cell</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• Each bit is stored in a bistable 6-transistor cross-coupled inverter latch</li>
                  <li>• Static retention: No refresh cycles required</li>
                  <li>• Fast read access with low power standby</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#FBBF24] mb-1">Control Line Logic</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• <span className="text-[#34D399]">CS (Chip Select):</span> Enables internal decoders</li>
                  <li>• <span className="text-[#F59E0B]">WE (Write Enable):</span> Strobes data into cell</li>
                  <li>• <span className="text-[#38BDF8]">OE (Output Enable):</span> Drives cell data to bus</li>
                </ul>
              </div>
            </div>

            <div className="mt-3 p-2.5 bg-[#0F172A] border border-[#1E293B] rounded-lg text-[11px]">
              <span className="text-[#34D399] font-bold">Capacity Accuracy:</span> The CoreLab Data RAM is strictly 256 bytes (0x00 to 0xFF). It does not claim 2KB or 64KB capacity. In vintage microcomputer architectures, 256-byte static memories were built using discrete SRAM pairs (such as 256×4 bit chips) or integrated RAM/IO chips.
            </div>
          </div>
        </div>
      );

    case 'CONTROL_UNIT':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#F59E0B] mb-1">
              Control Unit Micro-Sequencer & PLA Control Matrix
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Master state sequencer and opcode decoder. Translates the opcode from IR, the current T-state counter, and CPU condition flags into electrical gating signals for the entire datapath.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">1. Opcode Decoder PLA</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  Decodes 4-bit opcode (MOV, ADD, LOAD, etc.) into one-hot instruction enable signals, identifying instruction class and addressing mode.
                </p>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#34D399] mb-1">2. 5-Stage T-State Ring Counter</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  Sequences each instruction cycle into distinct micro-operations: T0 (FETCH) → T1 (DECODE) → T2 (EXECUTE) → T3 (MEMORY) → T4 (WRITE-BACK).
                </p>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#FBBF24] mb-1">3. Control Signal Matrix</div>
                <p className="text-[11px] text-[#CBD5E1] leading-relaxed">
                  Generates active-high and active-low control assertions: PC_INC, PC_LE, IR_LE, MAR_LE, MDR_OE, RAM_WE, REG_WR, ALU_S[3:0].
                </p>
              </div>
            </div>
          </div>
        </div>
      );

    case 'INTERNAL_BUS':
    case 'ADDRESS_BUS':
    case 'DATA_BUS':
    case 'INSTRUCTION_BUS':
    case 'CONTROL_BUS':
      return (
        <div className="space-y-4 text-xs font-mono">
          <div className="bg-[#111827] border border-[#263342] rounded-xl p-4">
            <div className="text-sm font-bold text-[#34D399] mb-1">
              8-Bit Central Internal Data Bus (Multi-Drop Tristate Backplane)
            </div>
            <p className="text-[#9CA3AF] text-[11px] font-sans leading-relaxed mb-4">
              Parallel 8-lane copper interconnect that acts as the universal shared conduit between ALU, Registers, MAR, and MDR.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#38BDF8] mb-1">Three-State (Tri-State) Logic Rule</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• High-Impedance (High-Z) mode disconnects inactive components electrically</li>
                  <li>• At any instant, EXACTLY ONE component drives the bus</li>
                  <li>• Multiple components can listen simultaneously without bus conflicts</li>
                </ul>
              </div>

              <div className="bg-[#18202F] p-3 rounded-lg border border-[#374151]">
                <div className="font-bold text-[#F59E0B] mb-1">Bus Line Disciplines</div>
                <ul className="text-[11px] text-[#CBD5E1] space-y-1">
                  <li>• 8 parallel copper traces (b0 through b7)</li>
                  <li>• Pull-up resistor networks prevent floating signals during transitions</li>
                  <li>• Signal propagation delay &lt; 8 ns across the CPU die</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      );

    default:
      return (
        <div className="p-4 bg-[#111827] border border-[#263342] rounded-xl text-xs text-[#9CA3AF]">
          Detailed internal architecture schematic for {componentId}.
        </div>
      );
  }
};
