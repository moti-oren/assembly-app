import { describe, expect, it } from 'vitest';
import { written } from '@/core/registerLink';
import {
  bitToShow,
  cpuWriteIndex,
  keptBits,
  rewrittenText,
  phaseText,
  cellLabel,
  equationText,
  freeWrite,
  registerChoices,
  registerTitle,
  unavailableText,
  withBitFlipped
} from './storageView';

describe('freeWrite', () => {
  it('starts with every bit written', () => {
    expect(freeWrite(8, null).request).toEqual({
      width: 8,
      held: 0x3c,
      input: 0xa5,
      enabled: 0xff
    });
  });

  it('keeps the values that fit a narrower register, and writes all of it', () => {
    const wide = { width: 16, held: 0x1234, input: 0xabcd, enabled: 0x00ff } as const;
    expect(freeWrite(8, wide).request).toEqual({
      width: 8,
      held: 0x34,
      input: 0xcd,
      enabled: 0xff
    });
  });

  it('keeps which bits are written while the width stays', () => {
    const half = { width: 16, held: 0x1234, input: 0xabcd, enabled: 0x00ff } as const;
    expect(freeWrite(16, half).request.enabled).toBe(0x00ff);
  });
});

describe('withBitFlipped', () => {
  const request = { width: 32, held: 0, input: 0, enabled: 0xffffffff } as const;

  it('flips one bit of the input', () => {
    expect(withBitFlipped(request, 'input', 31).input).toBe(0x80000000);
  });

  it('flips one write line', () => {
    expect(withBitFlipped(request, 'enabled', 0).enabled).toBe(0xfffffffe);
  });
});

describe('equationText', () => {
  it('says what the register held and what it holds', () => {
    expect(equationText(written('AX', 16, 0x1234, 0xbeef), 0xbeef)).toBe('AX: 0x1234 → 0xBEEF');
  });

  it('names the part that was written', () => {
    const write = written('AX', 16, 0x1234, 0x12ff, 0x00ff, 'AL');
    expect(equationText(write, 0x12ff)).toBe('AX: 0x1234 → 0x12FF (only AL is written)');
  });
});

describe('unavailableText', () => {
  it('says why, and what the page shows instead', () => {
    expect(unavailableText({ unavailable: 'NOP wrote no register.' })).toBe(
      'NOP wrote no register. The register on show is one to try by hand.'
    );
  });

  it('is null with a register to show, and before anything ran', () => {
    expect(unavailableText({ writes: [written('AX', 16, 0, 1)], note: null })).toBeNull();
    expect(unavailableText(null)).toBeNull();
  });
});

describe('registerChoices', () => {
  it('offers a choice only between several registers', () => {
    const ax = written('AX', 16, 0, 1);
    const bx = written('BX', 16, 1, 0);
    expect(registerChoices([ax])).toEqual([]);
    expect(registerChoices([ax, bx])).toEqual([ax, bx]);
  });
});

describe('cellLabel', () => {
  it('names a cell', () => {
    expect(cellLabel('flipFlop')).toBe('Flip-flop');
  });
});

describe('registerTitle', () => {
  it('counts the flip-flops', () => {
    expect(registerTitle(written('a0', 32, 0, 1))).toBe('a0: 32 flip-flops');
  });
});

describe('phaseText', () => {
  const request = { width: 8, held: 0x33, input: 0xa5, enabled: 0xff } as const;

  it('says the new value is held only when a write line let it in', () => {
    expect(phaseText('after', request)).toContain('holds the new value');
    const none = phaseText('after', { ...request, enabled: 0 });
    expect(none).not.toContain('new value');
    expect(none).toContain('still holds what it held');
    expect(phaseText('high', { ...request, enabled: 0 })).toContain('nothing changed');
  });

  it('says which bits were written when only some were', () => {
    expect(phaseText('after', { ...request, enabled: 0x0f })).toContain(
      'the others what they held'
    );
  });
});

describe('keptBits', () => {
  it('marks the bits whose write line is off, bit 0 first', () => {
    expect(keptBits({ width: 8, held: 0, input: 0, enabled: 0x0f })).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
      true,
      true
    ]);
  });
});

describe('cpuWriteIndex', () => {
  const ax = written('AX', 16, 0x1234, 0x5678, 0xffff);
  const bx = written('BX', 16, 0, 1, 0xffff);

  it('finds the write a register picked elsewhere is, values and all', () => {
    expect(cpuWriteIndex([ax, bx], written('BX', 16, 0, 1, 0xffff))).toBe(1);
  });

  it('is -1 for another register, or the same one with a value changed', () => {
    expect(cpuWriteIndex([ax], written('CX', 16, 0x1234, 0x5678, 0xffff))).toBe(-1);
    expect(cpuWriteIndex([ax], written('AX', 16, 0x1234, 0x5679, 0xffff))).toBe(-1);
  });
});

describe('rewrittenText', () => {
  // MOV AL, 5 with AX = 0x1234: the inputs carry 0x1205, and only the low write lines are on.
  const request = { width: 16 as const, held: 0x1234, input: 0x1205, enabled: 0xffff };

  it('says that a bit the CPU did not write is written with what it held', () => {
    expect(rewrittenText({ ...request, enabled: 0x80ff }, 0x00ff)).toMatch(
      /^Bit 15 is written too, with the 0 it already held/
    );
    expect(rewrittenText(request, 0x00ff)).toMatch(/^Bits 8 to 15 are written too/);
  });

  it('is null where no line was added, or an added bit changes', () => {
    expect(rewrittenText({ ...request, enabled: 0x00ff }, 0x00ff)).toBeNull();
    expect(rewrittenText({ ...request, input: 0x9205, enabled: 0x80ff }, 0x00ff)).toBeNull();
  });
});

describe('bitToShow', () => {
  const request = { width: 16 as const, held: 0x0012, input: 0x7812, enabled: 0xffff };

  it('is the lowest bit the write changes', () => {
    expect(bitToShow(request)).toBe(11);
    expect(
      bitToShow({ ...request, width: 32, held: 0, input: 0x80000000, enabled: 0xffffffff })
    ).toBe(31);
  });

  it('is the lowest bit written when none changes, and none when none is written', () => {
    expect(bitToShow({ ...request, input: 0x0012, enabled: 0xff00 })).toBe(8);
    expect(bitToShow({ ...request, enabled: 0 })).toBeNull();
  });

  it('leaves out a bit that differs but is not written', () => {
    expect(bitToShow({ ...request, held: 0x0013, enabled: 0xff00 })).toBe(11);
  });
});
