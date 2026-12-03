import { describe, expect, it } from 'vitest';
import { markedParts, markTerms } from './glossaryText';

/** The ids marked in a text, in order. */
function ids(text: string): (string | undefined)[] {
  return markTerms(text)
    .filter((part) => part.id)
    .map((part) => part.id);
}

describe('markTerms', () => {
  it('gives the text back when the parts are joined', () => {
    for (const text of [
      '',
      'Nothing here.',
      'A stall and a flush, then forwarding.',
      '`stall` x'
    ]) {
      expect(
        markTerms(text)
          .map((part) => part.text)
          .join('')
      ).toBe(text);
    }
  });

  it('leaves a text with no term as one plain part, and an empty one as none', () => {
    expect(markTerms('Nothing here.')).toEqual([{ text: 'Nothing here.' }]);
    expect(markTerms('')).toEqual([]);
  });

  it('cuts a term out with the id', () => {
    expect(markTerms('It will stall now')).toEqual([
      { text: 'It will ' },
      { text: 'stall', id: 'stall' },
      { text: ' now' }
    ]);
  });

  it('never returns a term that is not marked', () => {
    expect(ids('The memory at this address holds a byte.')).toEqual([]);
  });

  it('matches a form as its term, and no other word', () => {
    expect(ids('It stalled.')).toEqual(['stall']);
    expect(ids('A pipelined CPU')).toEqual(['pipeline']);
    expect(ids('It pipelines nothing.')).toEqual([]);
    expect(ids('Many instructions flushed.')).toEqual(['flush']);
  });

  it('matches whole words only', () => {
    expect(ids('A stallion and unstalled')).toEqual([]);
    expect(ids('stall-free and stall_1')).toEqual([]);
    expect(ids('(stall), stall.')).toEqual(['stall']);
  });

  it('does not touch a digit, 0x or $', () => {
    expect(ids('stall2 and 2stall')).toEqual([]);
    expect(ids('0xBCD and $stall')).toEqual([]);
  });

  it('matches an exact term in its own case only', () => {
    expect(ids('if or and not')).toEqual([]);
    expect(ids('IF then OR')).toEqual(['if', 'or']);
    expect(ids('rd and RD')).toEqual(['rd']);
  });

  it('matches the others in any case and keeps the case of the text', () => {
    expect(markTerms('Stall')).toEqual([{ text: 'Stall', id: 'stall' }]);
    expect(markTerms('HAZARD')).toEqual([{ text: 'HAZARD', id: 'hazard' }]);
  });

  it('marks only the first occurrence of a term, a form counting as the term', () => {
    expect(ids('A stall, a stall, stalls and stalled.')).toEqual(['stall']);
  });

  it('lets the longest match win', () => {
    expect(ids('The branch predictor guesses')).toEqual(['branch-predictor']);
    expect(ids('the program counter')).toEqual(['program-counter']);
    expect(ids('the register file')).toEqual(['register-file']);
    expect(ids('a branch, then a branch predictor')).toEqual(['branch', 'branch-predictor']);
  });

  it('keeps the shorter term where the longer one is not there', () => {
    expect(ids('a branch decides')).toEqual(['branch']);
  });

  it('never marks inside a backtick span', () => {
    expect(ids('Run `stall` here')).toEqual([]);
    expect(ids('`a stall` then a stall')).toEqual(['stall']);
  });
});

describe('markedParts', () => {
  it('cuts a text at its marks', () => {
    expect(markedParts('א [[stall|stall]] ב [[flush|flush]].')).toEqual([
      { text: 'א ' },
      { text: 'stall', id: 'stall' },
      { text: ' ב ' },
      { text: 'flush', id: 'flush' },
      { text: '.' }
    ]);
  });

  it('keeps the words of a term marked a second time as plain text', () => {
    expect(markedParts('[[stall|a]] ו-[[stall|b]] ג')).toEqual([
      { text: 'a', id: 'stall' },
      { text: ' ו-b ג' }
    ]);
  });

  it('leaves a malformed mark as written', () => {
    expect(markedParts('א [[stall|b ו-[[ג]] [[|x]]')).toEqual([
      { text: 'א [[stall|b ו-[[ג]] [[|x]]' }
    ]);
    expect(markedParts('')).toEqual([]);
  });
});
