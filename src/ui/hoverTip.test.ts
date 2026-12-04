import { describe, expect, it } from 'vitest';
import { cutTip, partCutTip, shownTip, tip } from './hoverTip';

describe('partCutTip', () => {
  it('is on the line, or on its part when the line is a row', () => {
    expect(partCutTip(false, false, 'text')).toEqual(cutTip('text'));
    expect(partCutTip(false, true, 'text')).toEqual({});
    expect(partCutTip(true, true, 'text')).toEqual(cutTip('text'));
    expect(partCutTip(true, false, 'text')).toEqual({});
  });
});

describe('tip', () => {
  it('draws the text as it is and speaks it without isolates', () => {
    expect(tip('\u2066t0\u2069 הועבר')).toEqual({
      'data-tip': '\u2066t0\u2069 הועבר',
      'aria-description': 't0 הועבר'
    });
  });

  it('is said to a screen reader as well', () => {
    expect(tip('5 unsigned')).toEqual({
      'data-tip': '5 unsigned',
      'aria-description': '5 unsigned'
    });
  });

  it('is nothing without a text', () => {
    expect(tip(undefined)).toEqual({});
    expect(tip(null)).toEqual({});
    expect(tip('')).toEqual({});
    expect(cutTip('')).toEqual({});
  });
});

describe('shownTip', () => {
  const shown = (dataset: DOMStringMap, scrollWidth = 100) =>
    shownTip({ dataset, scrollWidth, clientWidth: 100 });

  it('is what the element says', () => {
    expect(shown({ tip: 'Bit 3' })).toBe('Bit 3');
    expect(shown({})).toBe(null);
    expect(shown({ tip: '' })).toBe(null);
  });

  it('gives the whole of a text only while it is cut short', () => {
    expect(cutTip('mov ax, 5')).toEqual({ 'data-tip': 'mov ax, 5', 'data-tip-cut': '' });
    expect(shown({ tip: 'mov ax, 5', tipCut: '' })).toBe(null);
    expect(shown({ tip: 'mov ax, 5', tipCut: '' }, 101)).toBe('mov ax, 5');
  });
});
