import { describe, expect, it } from 'vitest';
import { changeSaid, insertionSaid } from './programNews';

describe('changeSaid', () => {
  it('says where a line went, or that it is gone', () => {
    expect(changeSaid({ kind: 'moved', from: 2, to: 1 })).toBe('L2 moved to L1');
    expect(changeSaid({ kind: 'removed', line: 3 })).toBe('L3 deleted');
  });
});

describe('insertionSaid', () => {
  it('says where new lines go', () => {
    expect(insertionSaid(4)).toBe('New lines go above L4');
    expect(insertionSaid(null)).toBe('New lines go at the end of the program');
  });
});
