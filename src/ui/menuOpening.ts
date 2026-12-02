/**
 * When the app's context menu opens in place of the browser's, and where it stands: the rules
 * that leave the browser its own menu, and the point the menu opens at.
 */

/** Where a menu opens, in the window's coordinates. */
export interface MenuPoint {
  x: number;
  y: number;
}

const TEXT_INPUTS = new Set(['text', 'search', 'url', 'email', 'tel', 'password', 'number']);

/**
 * Whether the browser's own menu stays: in a field text is typed in, on a link, and on text that
 * is selected, where it offers copying and pasting.
 */
export function keepsNativeMenu(target: Element, selection: Selection | null): boolean {
  if (target.closest('textarea, [contenteditable=""], [contenteditable="true"], a[href]')) {
    return true;
  }
  const input = target.closest('input');
  if (input && TEXT_INPUTS.has(input.type)) return true;
  return selection !== null && !selection.isCollapsed && selection.containsNode(target, true);
}

/** Whether nothing is offered at all: inside a dialog, a menu or a sheet, which are not the page. */
export function offersNothing(target: Element): boolean {
  return target.closest('[role="dialog"], [role="alertdialog"], [role="menu"]') !== null;
}

/** How close to the window's edge a menu's corner may open. */
const EDGE = 8;

/**
 * Where the menu opens: at the pointer, or, opened from the keyboard, under the start of what
 * has the focus; inside the window either way, even for a list taller than it.
 */
export function menuPoint(
  pointer: MenuPoint,
  focused: Pick<DOMRect, 'left' | 'bottom'> | null,
  view: { width: number; height: number }
): MenuPoint {
  const at = focused ? { x: focused.left + EDGE, y: focused.bottom } : pointer;
  return {
    x: Math.min(Math.max(at.x, EDGE), view.width - EDGE),
    y: Math.min(Math.max(at.y, EDGE), view.height - EDGE)
  };
}

/** A command's keys as a menu writes them at its right edge: `Ctrl+K`, or `⌘K` on a Mac. */
export function shortcutText(keys: readonly string[], apple: boolean): string {
  return keys.join(apple ? '' : '+');
}
