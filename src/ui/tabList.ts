/** The rules of the open tabs, over plain ids and names. */

/** Longer than this a name says no more: the strip cuts it long before. */
const NAME_LIMIT = 60;

/** How many lines a CPU's program has, how many instructions ran or were undone, and its task. */
export interface SessionWork {
  lines: number;
  executed: number;
  challenge: string | null;
}

/** Whether nothing would be lost by putting another CPU in this one's place. */
export function isEmptyWork({ lines, executed, challenge }: SessionWork): boolean {
  return lines === 0 && executed === 0 && challenge === null;
}

/** The tab to show once `closed` is: the one after it, or before it when it was the last. */
export function neighbourOf(ids: readonly string[], closed: string): string | null {
  const at = ids.indexOf(closed);
  if (at < 0) return null;
  return ids[at + 1] ?? ids[at - 1] ?? null;
}

/** The tabs other than `id`, in the strip's order. */
export function othersOf(ids: readonly string[], id: string): string[] {
  return ids.filter((other) => other !== id);
}

/** The tabs to the right of `id` in the strip; none when it is not there. */
export function rightOf(ids: readonly string[], id: string): string[] {
  const at = ids.indexOf(id);
  return at < 0 ? [] : ids.slice(at + 1);
}

/** The tab `delta` places from `active`, round the ends; from the start page, the first or last. */
export function stepFrom(
  ids: readonly string[],
  active: string | null,
  delta: 1 | -1
): string | null {
  if (ids.length === 0) return null;
  const at = active === null ? -1 : ids.indexOf(active);
  if (at < 0) return (delta === 1 ? ids[0] : ids.at(-1)) ?? null;
  return ids[(at + delta + ids.length) % ids.length] ?? null;
}

/** The ids with `id` as the one used last. */
export function usedLast(order: readonly string[], id: string): string[] {
  return [...order.filter((other) => other !== id), id];
}

/** The first `Untitled-<n>` that nothing is called. */
export function freeName(taken: Iterable<string>): string {
  const names = new Set(taken);
  let number = 1;
  while (names.has(`Untitled-${number}`)) number++;
  return `Untitled-${number}`;
}

/** A typed name as a tab takes it, or null when it says nothing. */
export function cleanName(text: string): string | null {
  const name = text.replace(/\s+/g, ' ').trim().slice(0, NAME_LIMIT).trim();
  return name === '' ? null : name;
}
