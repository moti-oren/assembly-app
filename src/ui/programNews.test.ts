import { describe, expect, it } from 'vitest';
import { spoken } from './hebrewText';
import { ENGLISH } from './messages';
import { he } from './messages/he';
import { changeSaid, insertionSaid } from './programNews';

const ISOLATES = [0x2066, 0x2067, 0x2068, 0x2069].map((code) => String.fromCharCode(code));

const en = ENGLISH.program.news;

describe('changeSaid', () => {
  it('says where a line went, or that it is gone', () => {
    expect(changeSaid({ kind: 'moved', from: 2, to: 1 }, en)).toBe('L2 moved to L1');
    expect(changeSaid({ kind: 'removed', line: 3 }, en)).toBe('L3 deleted');
  });

  it('says it in Hebrew, and what is spoken holds no direction character', () => {
    const said = spoken(changeSaid({ kind: 'moved', from: 2, to: 1 }, he.program.news));
    expect(said).toBe('L2 עברה ל-L1');
    expect([...said].some((char) => ISOLATES.includes(char))).toBe(false);
  });
});

describe('insertionSaid', () => {
  it('says where new lines go', () => {
    expect(insertionSaid(4, en)).toBe('New lines go above L4');
    expect(insertionSaid(null, en)).toBe('New lines go at the end of the program');
  });

  it('says it in Hebrew', () => {
    expect(spoken(insertionSaid(4, he.program.news))).toBe('שורות חדשות נכנסות מעל L4');
    expect(insertionSaid(null, he.program.news)).toBe('שורות חדשות נכנסות בסוף התוכנית');
  });
});
