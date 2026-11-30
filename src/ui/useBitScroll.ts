import { nextTick, onActivated, onScopeDispose, shallowRef, watch, type Ref } from 'vue';
import { useEventListener, useResizeObserver } from '@vueuse/core';
import { hiddenBits, type BitScroll } from './hiddenBits';
import { usePreferences } from './usePreferences';

const ALL_IN_SIGHT: BitScroll = { scrolls: false, left: null, right: null, leadHidden: false };

interface Opening {
  /** What opens the rows anew as it changes: another width, another instruction. */
  changed: () => unknown;
  /** A bit that has to be in sight when they open, with the bits above it; null for none. */
  bit: () => number | null;
}

/**
 * Rows of bits that scroll sideways: they open at their right end, where the low bits are, or on
 * the bit asked for, and what is out of sight is known. The columns are read off the elements that
 * carry `data-bit-number`, and the rows' names cover `.logic-label`'s width on the left.
 */
export function useBitScroll(rows: Readonly<Ref<HTMLElement | null>>, opening: Opening) {
  const { calm } = usePreferences();
  const hidden = shallowRef<BitScroll>(ALL_IN_SIGHT);

  function viewOf(element: HTMLElement): { left: number; right: number } {
    const box = element.getBoundingClientRect();
    const label = element.querySelector('.logic-label')?.getBoundingClientRect().width ?? 0;
    return { left: box.left + label, right: box.right };
  }

  function seen(element: HTMLElement): BitScroll {
    if (element.scrollWidth <= element.clientWidth + 1) return ALL_IN_SIGHT;
    const cells = [...element.querySelectorAll<HTMLElement>('[data-bit-number]')];
    const columns = cells.map((cell) => {
      const { left, right } = cell.getBoundingClientRect();
      return { bit: Number(cell.dataset.bitNumber), left, right };
    });
    return {
      scrolls: true,
      ...hiddenBits(columns, viewOf(element)),
      leadHidden: element.scrollLeft > 1
    };
  }

  function measure(): void {
    const element = rows.value;
    if (!element || element.clientWidth === 0) return;
    const next = seen(element);
    if (JSON.stringify(next) !== JSON.stringify(hidden.value)) hidden.value = next;
  }

  async function open(): Promise<void> {
    await nextTick();
    const element = rows.value;
    // On a page that is not shown there is nothing to open: it opens when it is.
    if (!element || element.clientWidth === 0) return;
    element.scrollLeft = element.scrollWidth;
    const bit = opening.bit();
    const cell = bit === null ? null : element.querySelector(`[data-bit-number="${bit}"]`);
    // Cut off on the left: brought in at the right, so the bits above it come with it.
    if (cell && cell.getBoundingClientRect().left < viewOf(element).left) {
      const { right, width } = cell.getBoundingClientRect();
      element.scrollLeft += right + width - element.getBoundingClientRect().right;
    }
    measure();
  }

  watch([rows, opening.changed], open, { immediate: true });
  onActivated(open);

  let frame = 0;
  onScopeDispose(() => cancelAnimationFrame(frame));
  useEventListener(
    rows,
    'scroll',
    () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    },
    { passive: true }
  );

  let shown = false;
  useResizeObserver(rows, ([entry]) => {
    const now = entry.contentRect.width > 0;
    // Shown again, or resized while at the end: there is where it stays.
    if (now && (!shown || hidden.value.right === null)) void open();
    else measure();
    shown = now;
  });

  /** Brings the bits that are out of sight on one side into it, as many as fit. */
  function show(side: 'left' | 'right'): void {
    const element = rows.value;
    if (!element) return;
    const { left, right } = viewOf(element);
    element.scrollBy({
      left: (right - left) * 0.8 * (side === 'left' ? -1 : 1),
      behavior: calm.value ? 'auto' : 'smooth'
    });
  }

  return { hidden, show };
}
