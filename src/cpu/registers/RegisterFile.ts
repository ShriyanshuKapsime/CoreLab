import type { RegisterName } from '../types/cpu.types';

export class RegisterFile {
  private registers: Record<RegisterName, number> = {
    PC: 0,
    IR: 0,
    ACC: 0,
    R0: 0,
    R1: 0,
    R2: 0,
    R3: 0,
    MAR: 0,
    MDR: 0,
  };

  constructor() {
    this.reset();
  }

  public get(name: RegisterName): number {
    return this.registers[name];
  }

  public set(name: RegisterName, value: number): void {
    this.registers[name] = (value >>> 0) & 0xff;
  }

  public getAll(): Record<RegisterName, number> {
    return { ...this.registers };
  }

  public setAll(snapshot: Record<RegisterName, number>): void {
    for (const key of Object.keys(snapshot) as RegisterName[]) {
      this.registers[key] = (snapshot[key] >>> 0) & 0xff;
    }
  }

  public reset(): void {
    this.registers = {
      PC: 0,
      IR: 0,
      ACC: 0,
      R0: 0,
      R1: 0,
      R2: 0,
      R3: 0,
      MAR: 0,
      MDR: 0,
    };
  }
}
