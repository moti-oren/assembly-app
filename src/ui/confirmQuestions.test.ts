import { describe, expect, it } from 'vitest';
import { clearProgramQuestion, replaceProgramQuestion, resetCpuQuestion } from './confirmQuestions';

describe('clearProgramQuestion', () => {
  it('counts the lines in the title', () => {
    expect(clearProgramQuestion(1).title).toBe('Clear all 1 line?');
    expect(clearProgramQuestion(4).title).toBe('Clear all 4 lines?');
  });
});

describe('resetCpuQuestion', () => {
  it('counts the instructions the history loses', () => {
    expect(resetCpuQuestion(1).description).toBe(
      'Registers, flags and memory go back to their start values, and the history is cleared ' +
        "(1 instruction). The program is kept. This can't be undone."
    );
    expect(resetCpuQuestion(3).description).toContain('(3 instructions)');
  });
});

describe('replaceProgramQuestion', () => {
  it('names what comes in and counts what is lost', () => {
    expect(replaceProgramQuestion({ name: 'Sum 1..10', lines: 1 }).description).toBe(
      "“Sum 1..10” takes the place of your 1 line and starts the CPU afresh. Your program can't " +
        'be restored with Undo.'
    );
    expect(replaceProgramQuestion({ name: 'Sum', lines: 2 }).description).toContain('your 2 lines');
  });

  it('says nothing of a program before one was asked about', () => {
    expect(replaceProgramQuestion(null).description).toBe('');
  });
});
