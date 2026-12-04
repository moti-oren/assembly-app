import { describe, expect, it } from 'vitest';
import { spoken } from './hebrewText';
import { ENGLISH } from './messages';
import { he } from './messages/he';
import { canChange, canMove, insertionAfterLock, lockNote, moveRefusal } from './programLock';

const ISOLATES = [0x2066, 0x2067, 0x2068, 0x2069].map((code) => String.fromCharCode(code));

describe('a program with locked lines', () => {
  it('lets only the lines under the locked ones be changed', () => {
    expect(canChange(0, 2)).toBe(false);
    expect(canChange(1, 2)).toBe(false);
    expect(canChange(2, 2)).toBe(true);
  });

  it('moves no locked line, and no line in among them', () => {
    expect(canMove(0, 3, 2)).toBe(false);
    expect(canMove(3, 1, 2)).toBe(false);
    expect(canMove(3, 2, 2)).toBe(true);
    expect(canMove(2, 4, 2)).toBe(true);
  });

  it('says why a move was refused', () => {
    expect(moveRefusal(0, 2, ENGLISH.program.news)).toBe(
      'L0 is given by the challenge: it stays where it is'
    );
    expect(moveRefusal(2, 2, ENGLISH.program.news)).toBe(
      'L2 cannot move in among the lines the challenge gives'
    );
  });

  it('says why a move was refused in Hebrew, with no direction character once spoken', () => {
    const said = spoken(moveRefusal(0, 2, he.program.news));
    expect(said).toBe('L0 ניתנה באתגר: היא נשארת במקומה');
    expect([...said].some((char) => ISOLATES.includes(char))).toBe(false);
    expect(spoken(moveRefusal(2, 2, he.program.news))).toContain('לא יכולה לעבור');
  });

  it('says why a command on a line is not on offer', () => {
    expect(lockNote(0, 0, 2)).toBe('it is given by the challenge');
    expect(lockNote(1, 2, 2)).toBe('it is given by the challenge');
    expect(lockNote(2, 1, 2)).toBe('the lines above it are given by the challenge');
    expect(lockNote(2, 2, 2)).toBeNull();
    expect(lockNote(2, 3, 2)).toBeNull();
    expect(lockNote(0, 0, 0)).toBeNull();
    // The first line has nowhere to go up to, and no challenge is to blame for it.
    expect(lockNote(0, -1, 0)).toBeNull();
  });

  it('puts new lines under the locked ones at the highest', () => {
    expect(insertionAfterLock(0, 2)).toBe(2);
    expect(insertionAfterLock(1, 2)).toBe(2);
    expect(insertionAfterLock(3, 2)).toBe(3);
    expect(insertionAfterLock(null, 2)).toBeNull();
  });

  it('locks nothing when no line is locked', () => {
    expect(canChange(0, 0)).toBe(true);
    expect(canMove(1, 0, 0)).toBe(true);
    expect(insertionAfterLock(0, 0)).toBe(0);
  });
});
