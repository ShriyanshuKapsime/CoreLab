/**
 * Core type definitions for the 8-bit educational CPU
 */

export type RegisterName = 'PC' | 'IR' | 'ACC' | 'R0' | 'R1' | 'R2' | 'R3' | 'MAR' | 'MDR';

export type GeneralRegisterName = 'R0' | 'R1' | 'R2' | 'R3' | 'ACC';

export interface CPUFlags {
  zero: boolean;      // Z flag: Set if ALU result is 0
  carry: boolean;     // C flag: Set if unsigned addition > 255 or subtraction borrow
  negative: boolean;  // N flag: Set if bit 7 (sign bit) is 1
  overflow: boolean;  // V flag: Set on signed two's complement overflow
}

export type TState = 'T0' | 'T1' | 'T2' | 'T3' | 'T4';

export type ExecutionStage = 
  | 'IDLE'
  | 'FETCH'
  | 'DECODE'
  | 'EXECUTE'
  | 'MEMORY'
  | 'WRITE_BACK'
  | 'HALTED'
  | 'ERROR';

export type ComponentId = 
  | 'PC'
  | 'CONTROL_UNIT'
  | 'IR'
  | 'INSTRUCTION_MEMORY'
  | 'MAR'
  | 'MDR'
  | 'ACC'
  | 'R0'
  | 'R1'
  | 'R2'
  | 'R3'
  | 'ALU'
  | 'RAM'
  | 'INTERNAL_BUS'
  | 'ADDRESS_BUS'
  | 'DATA_BUS'
  | 'INSTRUCTION_BUS'
  | 'CONTROL_BUS'
  | 'FLAGS'
  | 'FLAG_Z'
  | 'FLAG_C'
  | 'FLAG_N'
  | 'FLAG_V'
  | 'MUX_A'
  | 'MUX_B';

export type BusType = 'ADDRESS' | 'DATA' | 'CONTROL' | 'INTERNAL' | 'INSTRUCTION';

export interface ActiveBus {
  type: BusType;
  source: ComponentId;
  destination: ComponentId;
  value?: number | string;
  description: string;
}

export interface MicroStepInfo {
  index: number;
  total: number;
  stage: ExecutionStage;
  tState: TState;
  subStageName: string;
  description: string;
  rtlOperations?: string[];
  controlSignals?: string[];
  activeComponents: ComponentId[];
  activeBuses: ActiveBus[];
}

export interface CPUStateSnapshot {
  registers: Record<RegisterName, number>;
  irString: string;
  flags: CPUFlags;
  stage: ExecutionStage;
  memory: number[]; // 256 bytes
  isHalted: boolean;
  cycleCount: number;
  instructionCount: number;
  activeComponents: ComponentId[];
  activeBuses: ActiveBus[];
  lastError: string | null;
  microStep?: MicroStepInfo | null;
}
