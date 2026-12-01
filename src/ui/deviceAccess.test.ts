import { describe, expect, it } from 'vitest';
import {
  digitTip,
  MOS6502_DEVICE_ACCESS,
  RV32_DEVICE_ACCESS,
  X86_DEVICE_ACCESS
} from './deviceAccess';

describe('the device access of each CPU', () => {
  it('writes a byte in the notation of its own programs and panels', () => {
    expect(X86_DEVICE_ACCESS.byte(0x80)).toBe('80h');
    expect(RV32_DEVICE_ACCESS.byte(0x80)).toBe('0x80');
    expect(MOS6502_DEVICE_ACCESS.byte(0x80)).toBe('$80');
  });
});

describe('digitTip', () => {
  it('says what was written to the digit, and where', () => {
    expect(digitTip(X86_DEVICE_ACCESS, 0x10, 0x3f)).toBe(
      '3Fh, written to port 10h. Bits 0 to 7 light a, b, c, d, e, f, g and the dot.'
    );
  });
});
