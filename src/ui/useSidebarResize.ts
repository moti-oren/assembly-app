import { onBeforeUnmount } from 'vue';
import type { SashMove, SidebarState } from './sidebarColumn';

/** How far a key moves the line between two panels: Home and End, as far as it goes. */
const KEY_STEPS: Partial<Record<string, number>> = {
  ArrowUp: -16,
  ArrowDown: 16,
  Home: -Infinity,
  End: Infinity
};

type Measured<K extends string> = Omit<SashMove<K>, 'dy'>;

/**
 * Moving the line between two open sidebar panels, by dragging it or with the keyboard. What
 * the move does to their sizes is the page's (`state`); it is told how tall they were drawn.
 */
export function useSidebarResize<K extends string>(
  state: () => SidebarState<K>,
  height: (key: K) => number
) {
  let drag: { pointerId: number; startY: number; measured: Measured<K> } | null = null;
  /** Where the pointer is, and the frame that will follow it there: one write a frame. */
  let pointerY = 0;
  let frame = 0;

  function measure(open: readonly K[], above: K, below: K): Measured<K> {
    const heights = new Map(open.map((key) => [key, height(key)] as const));
    return { above, below, heights };
  }

  function onMove(event: PointerEvent): void {
    if (!drag || event.pointerId !== drag.pointerId) return;
    pointerY = event.clientY;
    frame ||= requestAnimationFrame(follow);
  }

  function follow(): void {
    frame = 0;
    if (drag) state().resize({ ...drag.measured, dy: pointerY - drag.startY });
  }

  function stop(): void {
    // Let go between two frames: the line ends where the pointer did.
    if (frame) {
      cancelAnimationFrame(frame);
      follow();
    }
    drag = null;
    document.documentElement.classList.remove('resizing');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', stop);
    window.removeEventListener('pointercancel', stop);
  }

  function start(event: PointerEvent, open: readonly K[], above: K, below: K): void {
    if (event.button !== 0 || drag) return;
    event.preventDefault();
    const measured = measure(open, above, below);
    drag = { pointerId: event.pointerId, startY: event.clientY, measured };
    document.documentElement.classList.add('resizing');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  }

  function onKey(event: KeyboardEvent, open: readonly K[], above: K, below: K): void {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const dy = KEY_STEPS[event.key];
    if (dy === undefined) return;
    event.preventDefault();
    state().resize({ ...measure(open, above, below), dy });
  }

  onBeforeUnmount(stop);

  return { start, onKey };
}
