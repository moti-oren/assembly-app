import { computed, ref, type Ref } from 'vue';
import { lineMoveOf, type LineMove } from './programKeys';
import { isPlainKey } from './rovingKeys';

/** A control of a program line, by the name its `data-action` gives it. */
interface Stop {
  line: number;
  action: string;
}

interface ProgramLines {
  list: Readonly<Ref<HTMLElement | null>>;
  length: () => number;
  /** How many lines at the top are a challenge's own, with no controls but their bytes. */
  locked: () => number;
  /** The line Tab lands on first: the one that runs next. */
  next: () => number;
  /** Alt with Up or Down was pressed on a control of a line. */
  move: (move: LineMove, action: string) => void;
}

/**
 * The program's lines for the keyboard: one stop for Tab, Up and Down by line, Left and Right among
 * a line's controls, Home and End to the first and last line, and Alt with Up or Down to move the
 * line itself.
 */
export function useProgramKeys({ list, length, locked, next, move }: ProgramLines) {
  const cursor = ref<Stop | null>(null);

  const stop = computed<Stop>(() => {
    const last = length() - 1;
    if (cursor.value && cursor.value.line <= last) return cursor.value;
    // Every other line has its menu at every width; a given one has its bytes at most.
    const line = Math.min(Math.max(cursor.value?.line ?? next(), locked()), last);
    return { line, action: line < locked() ? 'code' : 'more' };
  });

  /** The control of a line that is the stop for Tab, if one of its own is. */
  function stopOf(line: number): string | null {
    return stop.value.line === line ? stop.value.action : null;
  }

  function onFocusin(event: FocusEvent): void {
    cursor.value = stopAt(event.target) ?? cursor.value;
  }

  // Only while the focus is in the list is a line's other control the stop: bytes and buttons come
  // and go with the width, and the list would be out of reach without its stop.
  function onFocusout(event: FocusEvent): void {
    if (!cursor.value || list.value?.contains(event.relatedTarget as Node | null)) return;
    const { line } = cursor.value;
    cursor.value = line < locked() ? null : { line, action: 'more' };
  }

  function onKeydown(event: KeyboardEvent): void {
    const at = stopAt(event.target);
    if (!at) return;
    const change = lineMoveOf(event, at.line, length());
    const target = !change && isPlainKey(event) ? controlFor(event.key, at) : undefined;
    if (!change && target === undefined) return;
    // Caught on the way down and stopped: on the menu button an arrow would open the menu, which
    // Enter and Space open, and the lines under it could not be reached.
    event.preventDefault();
    event.stopPropagation();
    if (change) move(change, at.action);
    else target?.focus();
  }

  /** The control a key goes to; null when there is none that way, undefined for another key. */
  function controlFor(key: string, at: Stop): HTMLElement | null | undefined {
    switch (key) {
      case 'ArrowUp':
        return lineControl(at.line - 1, -1, at.action);
      case 'ArrowDown':
        return lineControl(at.line + 1, 1, at.action);
      case 'Home':
        return lineControl(0, 1, at.action);
      case 'End':
        return lineControl(length() - 1, -1, at.action);
      case 'ArrowLeft':
        return besideControl(at, -1);
      case 'ArrowRight':
        return besideControl(at, 1);
      default:
        return undefined;
    }
  }

  function controlsOf(line: number): HTMLElement[] {
    const controls = list.value?.querySelectorAll<HTMLElement>(
      `li[data-row="${line}"] [data-action]`
    );
    return [...(controls ?? [])].filter((control) => control.getClientRects().length > 0);
  }

  /** The same control of the nearest line from `line` on, or its menu; a line with none is passed. */
  function lineControl(line: number, by: 1 | -1, action: string): HTMLElement | null {
    for (let at = line; at >= 0 && at < length(); at += by) {
      const controls = controlsOf(at);
      const named = (name: string) => controls.find((control) => control.dataset.action === name);
      const found = named(action) ?? named('more') ?? controls[0];
      if (found) return found;
    }
    return null;
  }

  function besideControl(at: Stop, by: 1 | -1): HTMLElement | null {
    const controls = controlsOf(at.line);
    const index = controls.findIndex((control) => control.dataset.action === at.action);
    return controls[index + by] ?? null;
  }

  return { stopOf, onFocusin, onFocusout, onKeydown };
}

function stopAt(target: EventTarget | null): Stop | null {
  if (!(target instanceof HTMLElement)) return null;
  const control = target.closest<HTMLElement>('[data-action]');
  const row = target.closest<HTMLElement>('li[data-row]');
  if (!control?.dataset.action || !row) return null;
  return { line: Number(row.dataset.row), action: control.dataset.action };
}
