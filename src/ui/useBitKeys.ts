import { bitMove } from './bitMove';
import { isPlainKey } from './rovingKeys';
import { useRovingStop } from './useRovingStop';

/**
 * A row of bits for the keyboard: one stop for Tab, Left, Right, Home and End along the row, Up
 * and Down to the same bit of the next row beside it. The rows are siblings: each one's element
 * carries `data-bit-row`, and each of its buttons `data-bit-stop` with its bit. `start` is the bit
 * Tab lands on first.
 */
export function useBitKeys(width: () => number, start: () => number = () => 0) {
  const { stop, onFocusin } = useRovingStop(width, start, bitOf);

  function onKeydown(event: KeyboardEvent): void {
    const bit = bitOf(event.target);
    if (bit === null || !isPlainKey(event)) return;
    const target = targetOf(event.key, event.currentTarget as HTMLElement, bit, width());
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  return { stop, onFocusin, onKeydown };
}

/** The button a key goes to; null when there is none that way, or for another key. */
function targetOf(key: string, row: HTMLElement, bit: number, width: number): HTMLElement | null {
  const along = bitMove(key, bit, width);
  if (along !== null) return bitIn(row, along);
  if (key === 'ArrowUp') return sameBitOfNextRow(row, bit, -1);
  if (key === 'ArrowDown') return sameBitOfNextRow(row, bit, 1);
  return null;
}

function bitOf(target: EventTarget | null): number | null {
  const button =
    target instanceof HTMLElement ? target.closest<HTMLElement>('[data-bit-stop]') : null;
  return button ? Number(button.dataset.bitStop) : null;
}

function bitIn(row: Element, bit: number): HTMLElement | null {
  return row.querySelector<HTMLElement>(`[data-bit-stop="${bit}"]`);
}

/** The nearest row that way with a button for the bit; a row without one is stepped over. */
function sameBitOfNextRow(row: HTMLElement, bit: number, by: 1 | -1): HTMLElement | null {
  const rows = [...(row.parentElement?.querySelectorAll('[data-bit-row]') ?? [])];
  for (let at = rows.indexOf(row) + by; at >= 0 && at < rows.length; at += by) {
    const found = bitIn(rows[at], bit);
    if (found) return found;
  }
  return null;
}
