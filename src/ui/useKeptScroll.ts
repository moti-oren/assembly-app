import { onActivated, type Ref } from 'vue';
import { useEventListener } from '@vueuse/core';

/**
 * Keeps how far everything inside `root` is scrolled while its page is out of sight: a browser
 * forgets it once the page leaves the document.
 */
export function useKeptScroll(root: Readonly<Ref<HTMLElement | null>>): void {
  const places = new Map<Element, { top: number; left: number }>();

  /** Lets go of what left the page, which is in the document whenever this is asked. */
  function dropGone(): void {
    for (const element of places.keys()) if (!element.isConnected) places.delete(element);
  }

  // A scroll does not bubble, so each is caught on its way down.
  useEventListener(
    root,
    'scroll',
    ({ target }: Event) => {
      if (!(target instanceof Element)) return;
      if (!places.has(target)) dropGone();
      places.set(target, { top: target.scrollTop, left: target.scrollLeft });
    },
    { capture: true, passive: true }
  );

  onActivated(() => {
    dropGone();
    for (const [element, { top, left }] of places) {
      element.scrollTop = top;
      element.scrollLeft = left;
    }
  });
}
