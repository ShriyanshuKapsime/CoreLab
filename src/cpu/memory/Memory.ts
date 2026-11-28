/**
 * 256-byte addressable RAM (8-bit address space, 8-bit values 0-255)
 */
export class Memory {
  private data: Uint8Array = new Uint8Array(256);

  constructor() {
    this.reset();
  }

  public read(address: number): number {
    const safeAddr = (address >>> 0) & 0xff;
    return this.data[safeAddr];
  }

  public write(address: number, value: number): void {
    const safeAddr = (address >>> 0) & 0xff;
    this.data[safeAddr] = (value >>> 0) & 0xff;
  }

  public getDump(): number[] {
    return Array.from(this.data);
  }

  public loadDump(dump: number[]): void {
    for (let i = 0; i < 256; i++) {
      this.data[i] = dump[i] !== undefined ? ((dump[i] >>> 0) & 0xff) : 0;
    }
  }

  public reset(): void {
    this.data.fill(0);
  }
}
