import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { useProgramKeys } from './useProgramKeys';

function keysOf(length: number, { locked = 0, next = 0 } = {}) {
  return useProgramKeys({
    list: ref(null),
    length: () => length,
    locked: () => locked,
    next: () => next,
    move: vi.fn()
  });
}

/** The one line that is the stop for Tab, with the control of it. */
function stopsOf(keys: ReturnType<typeof keysOf>, length: number): string[] {
  return Array.from({ length }, (_, line) => line).flatMap((line) => {
    const action = keys.stopOf(line);
    return action ? [`${line} ${action}`] : [];
  });
}

describe('useProgramKeys', () => {
  it('has one stop for Tab: the menu of the line that runs next', () => {
    expect(stopsOf(keysOf(5, { next: 2 }), 5)).toEqual(['2 more']);
  });

  it('stays in the program when the next line is past its end', () => {
    expect(stopsOf(keysOf(3, { next: 3 }), 3)).toEqual(['2 more']);
  });

  it('starts after the given lines of a challenge, which have no menu', () => {
    expect(stopsOf(keysOf(4, { locked: 2, next: 0 }), 4)).toEqual(['2 more']);
    expect(stopsOf(keysOf(2, { locked: 2, next: 0 }), 2)).toEqual(['1 code']);
  });

  it('has none in an empty program', () => {
    expect(stopsOf(keysOf(0), 0)).toEqual([]);
  });
});
