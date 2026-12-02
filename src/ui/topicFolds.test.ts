import { describe, expect, it } from 'vitest';
import { toggled, visited } from './topicFolds';

describe('a section that is gone to', () => {
  it('opens alone while the others fold, the CPU’s too', () => {
    expect(visited(['cpu', 'numbers'], 'logic', true)).toEqual(['logic']);
    expect(visited(['logic'], 'cpu', true)).toEqual(['cpu']);
  });

  it('opens beside the others while they are left as they are', () => {
    expect(visited(['cpu'], 'logic', false)).toEqual(['cpu', 'logic']);
    expect(visited(['cpu', 'logic'], 'logic', false)).toEqual(['cpu', 'logic']);
  });
});

describe('the header of a section', () => {
  it('folds it, leaving the others open', () => {
    expect(toggled(['cpu', 'logic'], 'cpu', true)).toEqual(['logic']);
    expect(toggled(['cpu', 'logic'], 'logic', false)).toEqual(['cpu']);
  });

  it('opens it as going to it would', () => {
    expect(toggled(['cpu'], 'storage', true)).toEqual(['storage']);
    expect(toggled(['cpu'], 'storage', false)).toEqual(['cpu', 'storage']);
    expect(toggled([], 'cpu', true)).toEqual(['cpu']);
  });
});
