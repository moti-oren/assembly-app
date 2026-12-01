import { describe, expect, it } from 'vitest';
import { afterLeave, afterVisit, isOpen, opened, toggled } from './topicFolds';

describe('a topic under the CPU', () => {
  it('is open while it is the one gone to', () => {
    expect(isOpen({}, 'logic', 'logic')).toBe(true);
    expect(isOpen({}, 'cpu', 'logic')).toBe(false);
    expect(isOpen({}, 'numbers', 'logic')).toBe(false);
  });

  it('stays open once opened by hand, whichever is gone to', () => {
    const byHand = afterVisit(toggled({}, 'cpu', 'logic'));
    expect(isOpen(byHand, 'numbers', 'logic')).toBe(true);
    expect(isOpen(byHand, 'numbers', 'numbers')).toBe(true);
  });

  it('can be folded while it is on show, and opens as it is gone to again', () => {
    const byHand = toggled({}, 'logic', 'logic');
    expect(isOpen(byHand, 'logic', 'logic')).toBe(false);
    expect(isOpen(afterVisit(byHand), 'logic', 'logic')).toBe(true);
  });

  it('opens for what is asked of it, and is left alone when it is open', () => {
    expect(isOpen(opened({ logic: false }, 'logic', 'logic'), 'logic', 'logic')).toBe(true);
    const byHand = {};
    expect(opened(byHand, 'logic', 'logic')).toBe(byHand);
  });

  it('stays as it was when the CPU’s sidebar takes its sidebar’s place', () => {
    expect(isOpen(afterLeave({}, 'logic'), 'cpu', 'logic')).toBe(true);
    expect(isOpen(afterLeave({ logic: false }, 'logic'), 'cpu', 'logic')).toBe(false);
    expect(afterLeave({}, 'cpu')).toEqual({});
  });
});
