import { watch, type Ref } from 'vue';
import { rowNeighbour } from './gridNavigation';
import { isPlainKey } from './rovingKeys';
import { useRovingStop } from './useRovingStop';

/** A button of the list: a gate of a drawing is one too. */
type Stop = HTMLElement | SVGElement;

/**
 * Buttons in a list, wrapped or not, for the keyboard: one stop for Tab, Left and Right one at a
 * time, Up and Down by row as they are laid out, Home and End to the ends. Each button carries
 * `data-stop` with its place among `count`; `start` is the one Tab lands on first, and
 * `canFocus` says which are not disabled.
 */
export function useListKeys(
  root: Readonly<Ref<Element | null>>,
  count: () => number,
  start: () => number = () => 0,
  canFocus: (place: number) => boolean = () => true
) {
  const { stop, reset, onFocusin } = useRovingStop(count, start, placeOf, canFocus);
  // Another list: what Tab lands on is worked out afresh.
  watch(count, reset);

  function onKeydown(event: KeyboardEvent): void {
    const button = buttonOf(event.target);
    if (!button || !isPlainKey(event)) return;
    const buttons = [...(root.value?.querySelectorAll<Stop>('[data-stop]:not(:disabled)') ?? [])];
    const to = listMove(event.key, buttons, buttons.indexOf(button));
    if (to === null) return;
    event.preventDefault();
    buttons[to]?.focus();
  }

  return { stop, onFocusin, onKeydown };
}

function buttonOf(target: EventTarget | null): Stop | null {
  return target instanceof Element ? target.closest<Stop>('[data-stop]') : null;
}

function placeOf(target: EventTarget | null): number | null {
  const button = buttonOf(target);
  return button ? Number(button.dataset.stop) : null;
}

function listMove(key: string, buttons: readonly Stop[], at: number): number | null {
  switch (key) {
    case 'ArrowLeft':
      return Math.max(0, at - 1);
    case 'ArrowRight':
      return Math.min(buttons.length - 1, at + 1);
    case 'ArrowUp':
    case 'ArrowDown': {
      const boxes = buttons.map((button) => button.getBoundingClientRect());
      return rowNeighbour(boxes, at, key === 'ArrowDown');
    }
    case 'Home':
      return 0;
    case 'End':
      return buttons.length - 1;
    default:
      return null;
  }
}
