import { describe, expect, it } from 'vitest';
import { hiddenBits, leftEdge, rightEdge } from './hiddenBits';

/** Eight columns of 10, the top bit on the left. */
const columns = Array.from({ length: 8 }, (_, at) => ({
  bit: 7 - at,
  left: at * 10,
  right: at * 10 + 10
}));

describe('hiddenBits', () => {
  it('is none where the whole row is in sight', () => {
    expect(hiddenBits(columns, { left: 0, right: 80 })).toEqual({ left: null, right: null });
  });

  it('names the bits cut off on each side, a column half in sight among them', () => {
    expect(hiddenBits(columns, { left: 25, right: 60 })).toEqual({
      left: { high: 7, low: 5 },
      right: { high: 1, low: 0 }
    });
  });

  it('counts a column over the edge by less than a pixel as in sight', () => {
    expect(hiddenBits(columns, { left: 0.6, right: 79.4 })).toEqual({ left: null, right: null });
  });
});

const inSight = { scrolls: true, left: null, right: null, leadHidden: false };

describe('leftEdge', () => {
  it('writes and says the bits out of sight, or the one bit', () => {
    expect(leftEdge({ ...inSight, left: { high: 31, low: 22 } }, 32, null)).toEqual({
      text: '31–22',
      label: 'Show bits 31 to 22',
      leads: true
    });
    expect(leftEdge({ ...inSight, left: { high: 31, low: 31 } }, 32, 'carry')).toEqual({
      text: '31',
      label: 'Show bit 31',
      leads: true
    });
  });

  it('leads to what stands left of the top bit, when it is out of sight', () => {
    expect(leftEdge({ ...inSight, leadHidden: true }, 8, 'carry').label).toBe('Show the carry');
    expect(leftEdge({ ...inSight, leadHidden: true }, 8, null).leads).toBe(false);
    expect(leftEdge(inSight, 8, 'carry').leads).toBe(false);
  });

  it('names the top bit where it is in sight', () => {
    expect(leftEdge(inSight, 16, null)).toEqual({
      text: '15',
      label: 'Bit 15, the top one, is in sight',
      leads: false
    });
  });
});

describe('rightEdge', () => {
  it('leads to the low bits, or says they are in sight', () => {
    expect(rightEdge({ ...inSight, right: { high: 7, low: 0 } }).text).toBe('7–0');
    expect(rightEdge(inSight)).toEqual({ text: '0', label: 'Bit 0 is in sight', leads: false });
  });
});
