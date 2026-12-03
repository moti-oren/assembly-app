import { nextTick, watch, type Ref, type WatchSource } from 'vue';

/**
 * Keeps the focus inside a list region when a change removes or hides the element that held it:
 * the focus goes to the region itself, so a keyboard or screen-reader user stays where they were.
 * An element that stays (the search field, a heading's button) keeps its focus.
 */
export function useListFocusKeeper(
  region: Readonly<Ref<HTMLElement | null>>,
  changes: WatchSource[]
): void {
  watch(
    changes,
    () => {
      const list = region.value;
      const held = document.activeElement;
      if (!list || !(held instanceof HTMLElement) || held === list || !list.contains(held)) return;
      void nextTick(() => {
        const gone = !held.isConnected || held.getClientRects().length === 0;
        if (gone) list.focus();
      });
    },
    { flush: 'pre' }
  );
}
