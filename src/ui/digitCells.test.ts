import { describe, expect, it } from 'vitest';
import { digitCells, digitDirections } from './digitCells';

describe('digitCells', () => {
  it('counts places from the right', () => {
    expect(digitCells('1A', '').map(({ char, place }) => [char, place])).toEqual([
      ['1', 2],
      ['A', 1]
    ]);
  });

  it('waits where a mark is and where one just was, and nowhere else', () => {
    const first = digitCells('011', '001');
    expect(first.map((cell) => cell.waits)).toEqual([false, false, true]);
    const second = digitCells('001', '010', first);
    expect(second.map((cell) => cell.waits)).toEqual([false, true, true]);
    const third = digitCells('001', '000', second);
    expect(third.map((cell) => cell.waits)).toEqual([false, true, false]);
  });

  it('follows a mark by its place when the number gains a digit', () => {
    const longer = digitCells('10', '', digitCells('9', '1'));
    expect(longer.map((cell) => cell.waits)).toEqual([false, true]);
  });
});

describe('digitDirections', () => {
  it('rolls to a higher character up, and to a lower one down', () => {
    expect(digitDirections('0F2', '0A3')).toEqual({ 1: 'up', 2: 'down' });
  });

  it('matches places from the right, and leaves a new one out', () => {
    expect(digitDirections('9', '10')).toEqual({ 1: 'down' });
  });
});
