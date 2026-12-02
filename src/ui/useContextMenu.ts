import { computed, ref, shallowRef } from 'vue';
import { useEventListener } from '@vueuse/core';
import { menuAt, menuContent, paletteEntry, type MenuContent } from './contextMenu';
import { groupBy } from './groupBy';
import {
  keepsNativeMenu,
  menuPoint,
  offersNothing,
  shortcutText,
  type MenuPoint
} from './menuOpening';
import type { PaletteCommand } from './paletteCommand';
import { isApple } from './platform';
import { useShellParts } from './useShellParts';

/** How soon after Shift+F10 or the Menu key the browser's own `contextmenu` event may follow. */
const KEYED_MS = 1000;

/** Whether a key opens the menu of what has the focus, as it opens the browser's. */
const isMenuKey = (event: KeyboardEvent): boolean =>
  event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);

/**
 * The app's one context menu, in place of the browser's: what opens it, what it offers where it
 * opens, and where the focus goes once it has closed. A finger's long press keeps the browser's.
 */
export function useContextMenu() {
  const shell = useShellParts();
  const open = ref(false);
  /**
   * Counts the openings: each is a menu of its own, placed anew. The menu is placed again only
   * when its size changes, so a menu of the same size, still closing or open, would stay where
   * the last one was.
   */
  const opening = ref(0);
  const point = ref<MenuPoint>({ x: 0, y: 0 });
  const content = shallowRef<MenuContent>({ label: '', commands: [] });
  const groups = computed(() => groupBy(content.value.commands, (command) => command.group));

  /** What had the focus when the menu opened, which gets it back. */
  let returnTo: HTMLElement | SVGElement | null = null;
  /** A command waiting for the menu to finish closing. */
  let afterClose: PaletteCommand | null = null;
  /** Whether the menu was closed by a press or the focus elsewhere, which keeps the focus. */
  let leftOutside = false;
  let keyedAt = -Infinity;
  let touched = false;

  // The keys are taken here, as a browser that sends no `contextmenu` for them would leave them.
  useEventListener(window, 'keydown', onKeydown, { capture: true });
  useEventListener(
    window,
    'pointerdown',
    (event: PointerEvent) => {
      touched = event.pointerType === 'touch' || event.pointerType === 'pen';
    },
    { capture: true }
  );
  useEventListener(window, 'contextmenu', onContextMenu);
  // The menu stands where it opened: the user scrolling the page under it closes it, and so does
  // a narrower or wider window. A scroll the app makes itself (a running program's line) and a
  // phone's keyboard changing the height leave it open, with the focus where it is.
  useEventListener(window, 'wheel', closeOnWheel, { capture: true, passive: true });
  let width = window.innerWidth;
  useEventListener(window, 'resize', () => {
    if (window.innerWidth !== width) open.value = false;
    width = window.innerWidth;
  });

  function onKeydown(event: KeyboardEvent): void {
    const target = event.target;
    if (!isMenuKey(event) || !(target instanceof Element)) return;
    if (keepsNativeMenu(target, window.getSelection())) return;
    event.preventDefault();
    keyedAt = event.timeStamp;
    if (!offersNothing(target)) openAt(target, null);
  }

  function onContextMenu(event: MouseEvent): void {
    const target = event.target;
    if (event.defaultPrevented || !(target instanceof Element)) return;
    // The browser's own event for the keys, which already opened the menu.
    if (event.timeStamp - keyedAt < KEYED_MS) {
      keyedAt = -Infinity;
      event.preventDefault();
      return;
    }
    if (touched) return;
    if (keepsNativeMenu(target, window.getSelection())) return;
    event.preventDefault();
    if (!offersNothing(target)) openAt(target, { x: event.clientX, y: event.clientY });
  }

  /** Opens the menu of `target`: at the pointer, or under it when the keyboard asked. */
  function openAt(target: Element, pointer: MenuPoint | null): void {
    const palette = paletteEntry(isApple, shell.commands);
    content.value = menuContent(menuAt(target), shell.pageCommands(), palette);
    point.value = menuPoint(
      pointer ?? { x: 0, y: 0 },
      pointer ? null : target.getBoundingClientRect(),
      { width: window.innerWidth, height: window.innerHeight }
    );
    // A gate of a drawing is an SVG element, and takes the focus as a button does. An item of a
    // menu that is going away is no place to come back to: the one before it still is.
    const active = document.activeElement;
    if (!active?.closest('[data-context-menu]')) {
      returnTo = active instanceof HTMLElement || active instanceof SVGElement ? active : null;
    }
    afterClose = null;
    leftOutside = false;
    opening.value++;
    open.value = true;
  }

  function closeOnWheel(event: Event): void {
    if (!open.value) return;
    const menu = document.querySelector('[data-context-menu]');
    if (!(event.target instanceof Node && menu?.contains(event.target))) {
      open.value = false;
    }
  }

  function choose(command: PaletteCommand): void {
    open.value = false;
    if (command.moves) afterClose = command;
    else command.run();
  }

  /** A press or the focus outside the menu closes it there: the focus stays where it went. */
  function onInteractOutside(): void {
    leftOutside = true;
  }

  function onCloseAutoFocus(event: Event): void {
    // The menu's trigger is only the point it opens at: the focus goes back to what had it.
    event.preventDefault();
    const command = afterClose;
    afterClose = null;
    // Closed only to open again elsewhere: the focus is the new menu's.
    if (open.value) return;
    if (!leftOutside && command?.moves !== 'focus' && returnTo?.isConnected) {
      returnTo.focus({ preventScroll: true });
    }
    leftOutside = false;
    if (command) setTimeout(command.run);
  }

  const shortcutOf = (command: PaletteCommand): string | null =>
    command.keys ? shortcutText(command.keys, isApple) : null;

  return {
    open,
    opening,
    point,
    content,
    groups,
    choose,
    onInteractOutside,
    onCloseAutoFocus,
    shortcutOf
  };
}
