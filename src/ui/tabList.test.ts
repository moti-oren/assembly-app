import { describe, expect, it } from 'vitest';
import {
  cleanName,
  freeName,
  isEmptyWork,
  neighbourOf,
  othersOf,
  rightOf,
  stepFrom,
  usedLast
} from './tabList';

describe('isEmptyWork', () => {
  it('is a CPU with no program and no challenge that ran nothing', () => {
    const empty = { lines: 0, executed: 0, challenge: null };
    expect(isEmptyWork(empty)).toBe(true);
    expect(isEmptyWork({ ...empty, lines: 1 })).toBe(false);
    expect(isEmptyWork({ ...empty, executed: 1 })).toBe(false);
    expect(isEmptyWork({ ...empty, challenge: 'sum' })).toBe(false);
  });
});

describe('neighbourOf', () => {
  it('is the tab after the closed one, or before it at the end', () => {
    expect(neighbourOf(['a', 'b', 'c'], 'b')).toBe('c');
    expect(neighbourOf(['a', 'b', 'c'], 'c')).toBe('b');
    expect(neighbourOf(['a'], 'a')).toBeNull();
    expect(neighbourOf(['a'], 'x')).toBeNull();
  });
});

describe('othersOf and rightOf', () => {
  it('are the tabs but one, and those to its right, in the strip order', () => {
    expect(othersOf(['a', 'b', 'c'], 'b')).toEqual(['a', 'c']);
    expect(rightOf(['a', 'b', 'c'], 'a')).toEqual(['b', 'c']);
    expect(rightOf(['a', 'b', 'c'], 'c')).toEqual([]);
  });

  it('close nothing to the right of a tab that is not there', () => {
    expect(rightOf(['a', 'b'], 'x')).toEqual([]);
    expect(othersOf(['a', 'b'], 'x')).toEqual(['a', 'b']);
  });
});

describe('stepFrom', () => {
  it('goes round the ends', () => {
    expect(stepFrom(['a', 'b'], 'b', 1)).toBe('a');
    expect(stepFrom(['a', 'b'], 'a', -1)).toBe('b');
  });

  it('enters the tabs from the start page, and has nowhere to go without any', () => {
    expect(stepFrom(['a', 'b'], null, 1)).toBe('a');
    expect(stepFrom(['a', 'b'], null, -1)).toBe('b');
    expect(stepFrom([], null, 1)).toBeNull();
  });
});

describe('usedLast', () => {
  it('moves an id to the end, or adds it', () => {
    expect(usedLast(['a', 'b'], 'a')).toEqual(['b', 'a']);
    expect(usedLast(['a'], 'c')).toEqual(['a', 'c']);
  });
});

describe('freeName', () => {
  it('is the first number nothing has', () => {
    expect(freeName([])).toBe('Untitled-1');
    expect(freeName(['Untitled-1', 'Untitled-3', 'Sum'])).toBe('Untitled-2');
  });
});

describe('cleanName', () => {
  it('trims, and refuses a name that says nothing', () => {
    expect(cleanName('  my   loop \n')).toBe('my loop');
    expect(cleanName(' \t')).toBeNull();
    expect(cleanName('x'.repeat(200))).toHaveLength(60);
  });
});
