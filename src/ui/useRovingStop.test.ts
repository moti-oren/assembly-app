import { describe, expect, it } from 'vitest';
import { nextTick, ref } from 'vue';
import { useRovingStop } from './useRovingStop';

describe('useRovingStop', () => {
  it('starts at the first, or at the one asked for, and always in the list', () => {
    expect(useRovingStop(() => 4).stop.value).toBe(0);
    const at = (count: number, start: number) =>
      useRovingStop(
        () => count,
        () => start
      ).stop.value;
    expect(at(4, 2)).toBe(2);
    expect(at(2, 9)).toBe(1);
    expect(at(2, -1)).toBe(0);
  });

  it('leaves a place that can no longer have the focus', () => {
    const off = ref<number[]>([]);
    const { stop, moveTo } = useRovingStop(
      () => 4,
      () => 1,
      () => null,
      (place) => !off.value.includes(place)
    );
    moveTo(3);
    expect(stop.value).toBe(3);
    off.value = [3];
    expect(stop.value).toBe(1);
  });

  it('stays where the focus was, until the start changes', async () => {
    const count = ref(8);
    const start = ref(3);
    const { stop, moveTo } = useRovingStop(
      () => count.value,
      () => start.value
    );
    moveTo(6);
    expect(stop.value).toBe(6);
    start.value = 5;
    await nextTick();
    expect(stop.value).toBe(5);
    moveTo(7);
    count.value = 4;
    await nextTick();
    // A shorter list keeps the place as near as it can, as a narrower grid does.
    expect(stop.value).toBe(3);
  });
});
