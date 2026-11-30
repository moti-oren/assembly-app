import { computed, ref, watch } from 'vue';

/**
 * The one of `count` buttons that is the stop for Tab, by its place: the one that had the focus
 * last, or `start` until one has. `placeOf` reads a button's place from what took the focus, and
 * one that can no longer have it (`canFocus`) is not the stop: the list would be out of reach.
 */
export function useRovingStop(
  count: () => number,
  start: () => number = () => 0,
  placeOf: (target: EventTarget | null) => number | null = () => null,
  canFocus: (place: number) => boolean = () => true
) {
  const cursor = ref<number | null>(null);
  function reset(): void {
    cursor.value = null;
  }
  // Another choice made is the one to come back to.
  watch(start, reset);
  const stop = computed(() => {
    const kept = cursor.value !== null && canFocus(cursor.value) ? cursor.value : start();
    return Math.max(0, Math.min(kept, count() - 1));
  });

  function moveTo(place: number): void {
    cursor.value = place;
  }

  function onFocusin(event: FocusEvent): void {
    const place = placeOf(event.target);
    if (place !== null) moveTo(place);
  }

  return { stop, moveTo, reset, onFocusin };
}
