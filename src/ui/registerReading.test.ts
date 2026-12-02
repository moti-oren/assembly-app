import { describe, expect, it } from 'vitest';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import { MOS6502_REGISTERS, RV32_REGISTERS, X86_REGISTERS } from './registerReading';

const wrote = (...names: string[]) => ({ registersWritten: names }) as ExecutionRecord;

describe('X86_REGISTERS', () => {
  const registers = { ax: 0x1234, sp: 0xfffe, ip: 3 };

  it('reads a word register, and either half of AX to DX', () => {
    expect(X86_REGISTERS.read(registers, 'ax')).toEqual({ value: 0x1234, bits: 16 });
    expect(X86_REGISTERS.read(registers, 'ah')).toEqual({ value: 0x12, bits: 8 });
    expect(X86_REGISTERS.read(registers, 'al')).toEqual({ value: 0x34, bits: 8 });
    expect(X86_REGISTERS.read(registers, 'ip')).toEqual({ value: 3, bits: 16 });
    expect(X86_REGISTERS.read(registers, 'eax')).toBeNull();
  });

  it('counts a write to a half as one to its word, but not to the other half', () => {
    expect(X86_REGISTERS.wrote(wrote('al'), 'ax')).toBe(true);
    expect(X86_REGISTERS.wrote(wrote('ax'), 'ah')).toBe(true);
    expect(X86_REGISTERS.wrote(wrote('al'), 'ah')).toBe(false);
    expect(X86_REGISTERS.wrote(wrote('bx'), 'ax')).toBe(false);
  });

  it('names a register as the panels write it', () => {
    expect(X86_REGISTERS.label('al')).toBe('AL');
  });
});

describe('RV32_REGISTERS', () => {
  it('reads 32 bits unsigned, and names a register by its role too', () => {
    expect(RV32_REGISTERS.read({ x10: -1 }, 'x10')).toEqual({ value: 0xffffffff, bits: 32 });
    expect(RV32_REGISTERS.read({ pc: 0x1000 }, 'pc')).toEqual({ value: 0x1000, bits: 32 });
    expect(RV32_REGISTERS.read({}, 'a0')).toBeNull();
    expect(RV32_REGISTERS.label('x10')).toBe('a0 (x10)');
    expect(RV32_REGISTERS.label('pc')).toBe('PC');
    expect(RV32_REGISTERS.wrote(wrote('x10'), 'x10')).toBe(true);
  });
});

describe('MOS6502_REGISTERS', () => {
  it('reads 8-bit registers and the 16-bit PC', () => {
    const registers = { a: 0x2a, sp: 0xff, pc: 0x0600 };
    expect(MOS6502_REGISTERS.read(registers, 'a')).toEqual({ value: 0x2a, bits: 8 });
    expect(MOS6502_REGISTERS.read(registers, 'pc')).toEqual({ value: 0x0600, bits: 16 });
    expect(MOS6502_REGISTERS.read(registers, 'p')).toBeNull();
    expect(MOS6502_REGISTERS.label('sp')).toBe('SP');
    expect(MOS6502_REGISTERS.pointer).toBe('pc');
  });
});
