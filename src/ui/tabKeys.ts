/** The parts of a key press a tab's keys are told by. */
interface TabKeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

const plain = (press: TabKeyPress): boolean =>
  !press.ctrlKey && !press.metaKey && !press.shiftKey && !press.altKey;

/** What a key does on a tab of the strip: moves the focus along it, closes it or renames it. */
export type TabKeyAction = 'previous' | 'next' | 'first' | 'last' | 'close' | 'rename';

const ACTIONS: Record<string, TabKeyAction> = {
  ArrowLeft: 'previous',
  ArrowRight: 'next',
  Home: 'first',
  End: 'last',
  Delete: 'close',
  F2: 'rename'
};

export function tabKeyAction(press: TabKeyPress): TabKeyAction | null {
  return plain(press) ? (ACTIONS[press.key] ?? null) : null;
}

/** The place the focus moves to from `at` among `count` tabs, round the ends. */
export function movedTo(action: TabKeyAction, at: number, count: number): number {
  if (action === 'first') return 0;
  if (action === 'last') return count - 1;
  return (at + (action === 'next' ? 1 : -1) + count) % count;
}

/**
 * Where Alt+Page Up or Down goes, wherever the focus is. The browser keeps the keys its own tabs
 * are switched by, so these are not them.
 */
export function tabStep(press: TabKeyPress): 1 | -1 | null {
  if (!press.altKey || press.ctrlKey || press.metaKey || press.shiftKey) return null;
  if (press.key === 'PageDown') return 1;
  return press.key === 'PageUp' ? -1 : null;
}
