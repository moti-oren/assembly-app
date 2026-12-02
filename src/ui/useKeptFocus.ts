import { watch, type Ref, type WatchSource } from 'vue';

/**
 * Keeps the keyboard's place in a list or a grid that is drawn again under it (a step, a window
 * that moved, fewer columns): when what `source` gives changes while the focus is inside `root`,
 * `restore` runs once it is drawn, with what `source` gave before, to put the focus back or say
 * what it now stands on. `source` must give a new value at each change it is to follow (a new
 * array, as `() => [rows, columns]` does), since only a new value wakes the watchers.
 */
export function useKeptFocus<T>(
  root: Readonly<Ref<HTMLElement | null>>,
  source: WatchSource<T>,
  restore: (before: T) => void
): void {
  let hadFocus = false;
  watch(source, () => (hadFocus = root.value?.contains(document.activeElement) ?? false), {
    flush: 'pre'
  });
  watch(
    source,
    (_, before) => {
      if (hadFocus) restore(before);
    },
    { flush: 'post' }
  );
}
