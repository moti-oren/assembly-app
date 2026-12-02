import { describe, expect, it } from 'vitest';
import { cellAt, keptNews, keptPlace, type GridRow } from './memoryGrid';

describe('keptPlace', () => {
  it('keeps the place when the columns stay', () => {
    expect(keptPlace(18, 8, 8, 16)).toBe(18);
  });

  it('keeps the row and column when the columns change, not the place counted along', () => {
    // Row 2, column 4 with eight a row.
    expect(keptPlace(20, 8, 16, 16)).toBe(36);
    // Row 1, column 12 with sixteen: the last column of row 1 with eight.
    expect(keptPlace(28, 16, 8, 16)).toBe(15);
  });

  it('stays inside a grid with fewer rows', () => {
    expect(keptPlace(127, 8, 8, 4)).toBe(31);
  });

  it('is the first place of a grid with nothing in it', () => {
    expect(keptPlace(5, 8, 8, 0)).toBe(0);
    expect(keptPlace(5, 0, 8, 4)).toBe(0);
  });
});

describe('cellAt', () => {
  const cell = (point: number) => ({ byte: point, point, label: '', tip: undefined, char: '' });
  const rows: GridRow<number>[] = [
    { heading: '0', cells: [cell(0), cell(1)] },
    { heading: '2', cells: [cell(2), cell(3)] }
  ];

  it('counts the places row by row', () => {
    expect(cellAt(rows, 2, 3)?.point).toBe(3);
    expect(cellAt(rows, 2, 0)?.point).toBe(0);
  });

  it('has no cell past the grid', () => {
    expect(cellAt(rows, 2, 4)).toBeUndefined();
  });
});

describe('keptNews', () => {
  const cell = { byte: 0, point: 0x12, label: '0012: 00', tip: undefined, char: '' };

  it('says the label of another byte now under the focus', () => {
    expect(keptNews(cell, 0x00)).toBe('0012: 00');
    expect(keptNews(cell, null)).toBe('0012: 00');
  });

  it('says nothing when the same byte is still under it, as after a step', () => {
    expect(keptNews(cell, 0x12)).toBeNull();
    expect(keptNews(undefined, 0x12)).toBeNull();
  });
});
