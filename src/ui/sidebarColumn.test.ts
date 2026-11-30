import { describe, expect, it } from 'vitest';
import { panelAbove, resizePair } from './sidebarColumn';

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

describe('resizePair', () => {
  const tall = { height: 300, least: 208 };
  const short = { height: 200, least: 96 };

  it('moves the line and keeps the total', () => {
    expect(resizePair(tall, short, 50)).toEqual([350, 150]);
    expect(resizePair(tall, short, -80)).toEqual([220, 280]);
  });

  it('stops each panel at its own least height', () => {
    expect(resizePair(tall, short, 500)).toEqual([404, 96]);
    expect(resizePair(tall, short, -500)).toEqual([208, 292]);
  });

  it('leaves two panels that are already too small as they are', () => {
    expect(resizePair({ height: 90, least: 208 }, { height: 80, least: 96 }, 20)).toEqual([90, 80]);
  });
});
