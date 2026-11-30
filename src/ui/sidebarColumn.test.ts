import { describe, expect, it } from 'vitest';
import { movedSizes, panelAbove, panelStyle, sashValue } from './sidebarColumn';

describe('panelAbove', () => {
  const keys = ['a', 'b', 'c'];

  it('is the panel above when both are open', () => {
    expect(panelAbove(keys, 1, () => false)).toBe('a');
  });

  it('is none for the first panel, or beside a collapsed one', () => {
    expect(panelAbove(keys, 0, () => false)).toBeNull();
    expect(panelAbove(keys, 1, (key) => key === 'a')).toBeNull();
    expect(panelAbove(keys, 1, (key) => key === 'b')).toBeNull();
  });
});

describe('movedSizes', () => {
  const least = (key: string) => (key === 'tall' ? 208 : 96);
  function moved(tall: number, short: number, dy: number): number[] {
    const heights = new Map([
      ['tall', tall],
      ['short', short],
      ['other', 120]
    ]);
    const sizes = movedSizes({ above: 'tall', below: 'short', dy, heights }, least);
    expect(sizes.get('other')).toBe(120);
    return [sizes.get('tall')!, sizes.get('short')!];
  }

  it('moves the line and keeps the total', () => {
    expect(moved(300, 200, 50)).toEqual([350, 150]);
    expect(moved(300, 200, -80)).toEqual([220, 280]);
  });

  it('stops each panel at its own least height', () => {
    expect(moved(300, 200, 500)).toEqual([404, 96]);
    expect(moved(300, 200, -500)).toEqual([208, 292]);
    expect(moved(300, 200, Infinity)).toEqual([404, 96]);
    expect(moved(300, 200, -Infinity)).toEqual([208, 292]);
  });

  it('leaves two panels that are already too small as they are', () => {
    expect(moved(90, 80, 20)).toEqual([90, 80]);
  });
});

describe('sashValue', () => {
  it('is the share the panel above has, between what it can have', () => {
    expect(sashValue({ height: 300, least: 100 }, { height: 100, least: 80 })).toEqual({
      now: 75,
      min: 25,
      max: 80
    });
  });

  it('holds the value it is at, even for panels under their least height', () => {
    expect(sashValue({ height: 50, least: 200 }, { height: 50, least: 200 })).toEqual({
      now: 50,
      min: 50,
      max: 50
    });
    expect(sashValue({ height: 0, least: 9 }, { height: 0, least: 9 })).toEqual({
      now: 0,
      min: 0,
      max: 0
    });
  });
});

describe('panelStyle', () => {
  it('folds a collapsed panel to its header', () => {
    expect(panelStyle(true, 300, 96)['--section-flex']).toBe('0 0 auto');
  });

  it('sizes an open panel by its weight, between its least height and its content', () => {
    expect(panelStyle(false, 300, 96)).toEqual({
      '--section-flex': '300 1 0px',
      '--section-min': '96px',
      '--section-max': 'max-content'
    });
  });
});
