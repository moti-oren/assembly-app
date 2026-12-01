import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enterDigit, leaveDigit, settleDigit, startDigit } from './digitMotion';

/** An element as far as a motion is concerned: its classes, and the events of its motion. */
class Glyph extends EventTarget {
  readonly classes = new Set<string>();
  readonly classList = {
    add: (...names: string[]) => names.forEach((name) => this.classes.add(name)),
    remove: (...names: string[]) => names.forEach((name) => this.classes.delete(name))
  };
}

function glyph(): { element: Element; classes: Set<string> } {
  const element = new Glyph();
  return { element: element as unknown as Element, classes: element.classes };
}

/** The end of a transition of one property. */
function transitionEnd(propertyName: string): Event {
  return Object.assign(new Event('transitionend'), { propertyName });
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('a digit that comes in', () => {
  it('starts with its motion, and waits for a value in flight', () => {
    const { element, classes } = glyph();
    startDigit(element, 'roll-up');
    expect([...classes]).toEqual(['flight-wait', 'roll-up-enter']);
  });

  it.each([
    ['slid', () => transitionEnd('transform')],
    ['turned', () => new Event('animationend')]
  ])('is in once it has %s, and only then', (_how, end) => {
    const { element } = glyph();
    const done = vi.fn();
    enterDigit(element, done);
    element.dispatchEvent(transitionEnd('color'));
    expect(done).not.toHaveBeenCalled();
    element.dispatchEvent(end());
    element.dispatchEvent(end());
    vi.runAllTimers();
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('is left with no motion, whichever it had', () => {
    for (const motion of ['roll-up', 'roll-down', 'flip'] as const) {
      const { element, classes } = glyph();
      startDigit(element, motion);
      settleDigit(element);
      expect(classes.size).toBe(0);
    }
  });
});

describe('a digit that leaves', () => {
  it('goes the way it was told, and is gone when that ends', () => {
    const { element, classes } = glyph();
    const done = vi.fn();
    leaveDigit(element, 'roll-down', done);
    expect([...classes]).toEqual(['flight-wait', 'roll-down-leave']);
    element.dispatchEvent(transitionEnd('transform'));
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('is gone in the end even when its motion never ran', () => {
    const done = vi.fn();
    leaveDigit(glyph().element, 'flip', done);
    vi.advanceTimersByTime(840);
    expect(done).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(done).toHaveBeenCalledTimes(1);
  });
});
