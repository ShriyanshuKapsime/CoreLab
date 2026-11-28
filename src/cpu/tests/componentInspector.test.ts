import { describe, it, expect } from 'vitest';
import { getComponentDetails } from '../engine/componentInspectorData';
import { CPUEngine } from '../engine/CPUEngine';
import type { ComponentId } from '../types/cpu.types';

describe('Component Inspector Educational Data Engine', () => {
  const engine = new CPUEngine();
  const snapshot = engine.getSnapshot();

  const coreComponents: ComponentId[] = [
    'ALU',
    'R0',
    'R1',
    'R2',
    'R3',
    'ACC',
    'PC',
    'IR',
    'MAR',
    'MDR',
    'RAM',
    'CONTROL_UNIT',
    'INTERNAL_BUS',
    'FLAGS',
  ];

  it('provides all 6 required educational sections for every core component', () => {
    coreComponents.forEach((id) => {
      const details = getComponentDetails(id, snapshot, null, null);

      // 1. What is it?
      expect(details.whatIsIt).toBeDefined();
      expect(details.whatIsIt.length).toBeGreaterThan(15);

      // 2. Purpose inside the CPU
      expect(details.purpose).toBeDefined();
      expect(details.purpose.length).toBeGreaterThan(15);

      // 3. How it works
      expect(details.howItWorks).toBeDefined();
      expect(details.howItWorks.length).toBeGreaterThan(20);

      // 4. Inputs and outputs
      expect(details.inputsAndOutputs).toBeDefined();
      expect(details.inputsAndOutputs.inputs.length).toBeGreaterThan(0);
      expect(details.inputsAndOutputs.outputs.length).toBeGreaterThan(0);

      // 5. Role in the datapath
      expect(details.datapathRole).toBeDefined();
      expect(details.datapathRole.length).toBeGreaterThan(15);

      // 6. Concrete example from executing instruction
      expect(details.concreteExample).toBeDefined();
      expect(details.concreteExample.length).toBeGreaterThan(5);
    });
  });

  it('accurately specifies RAM capacity as 256 bytes without claiming 2KB or 64KB', () => {
    const ramDetails = getComponentDetails('RAM', snapshot, null, null);
    expect(ramDetails.whatIsIt).toContain('256 addressable bytes');
    expect(ramDetails.fullName).toContain('256-Byte Physical Data RAM');
    expect(ramDetails.chipModel).toContain('256×8');
    expect(ramDetails.logicalVsPhysicalNote).toContain('256 physical bytes (0x00–0xFF)');
  });

  it('clearly identifies MAR, MDR, PC, and IR as logical CPU registers, not memory chips', () => {
    const registers: ComponentId[] = ['MAR', 'MDR', 'PC', 'IR'];
    registers.forEach((regId) => {
      const details = getComponentDetails(regId, snapshot, null, null);
      expect(details.logicalVsPhysicalNote).toBeDefined();
      expect(details.logicalVsPhysicalNote?.toLowerCase()).toContain('logical cpu register');
      expect(details.logicalVsPhysicalNote?.toLowerCase()).not.toContain('independent memory chip');
    });
  });

  it('correctly provides live instruction examples during execution', () => {
    const cpu = new CPUEngine();
    cpu.loadProgram(`
      MOV R0, 15
      MOV R1, 25
      ADD R0, R1
      HALT
    `);

    cpu.step(); // MOV R0, 15
    cpu.step(); // MOV R1, 25
    const res = cpu.step(); // ADD R0, R1
    const aluDetails = getComponentDetails('ALU', cpu.getSnapshot(), res, null);

    expect(aluDetails.concreteExample).toContain('ADD');
    expect(aluDetails.currentActivity.inputs).toBeDefined();
    expect(aluDetails.currentActivity.output).toBe('40'); // 15 + 25 = 40
  });
});
