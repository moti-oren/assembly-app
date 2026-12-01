import { describe, expect, it } from 'vitest';
import { HEAT_STEPS, warmth } from './memoryHeat';

describe('warmth', () => {
  it('leaves the last write and unwritten bytes to their panel', () => {
    expect(warmth(0)).toBeUndefined();
    expect(warmth(undefined)).toBeUndefined();
  });

  it('cools down with age', () => {
    expect(warmth(1)).toBe('color-mix(in oklch, var(--changed) 58%, transparent)');
    expect(warmth(HEAT_STEPS - 1)).toBe('color-mix(in oklch, var(--changed) 12%, transparent)');
  });
});
