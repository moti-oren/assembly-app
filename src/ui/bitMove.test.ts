import { describe, expect, it } from 'vitest';
import { bitMove } from './bitMove';

describe('bitMove', () => {
  it('moves as the bits are drawn, the top bit on the left', () => {
    expect(bitMove('ArrowLeft', 3, 8)).toBe(4);
    expect(bitMove('ArrowRight', 3, 8)).toBe(2);
    expect(bitMove('Home', 3, 8)).toBe(7);
    expect(bitMove('End', 3, 8)).toBe(0);
  });

  it('stops at both ends', () => {
    expect(bitMove('ArrowLeft', 7, 8)).toBe(7);
    expect(bitMove('ArrowRight', 0, 8)).toBe(0);
  });

  it('leaves other keys alone', () => {
    expect(bitMove('ArrowUp', 3, 8)).toBeNull();
    expect(bitMove('Enter', 3, 8)).toBeNull();
  });
});
