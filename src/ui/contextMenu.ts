import type { MenuArea, PaletteCommand } from './paletteCommand';

/**
 * What the app's own context menu offers where it opens (when and where it opens is
 * `menuOpening.ts`). Each element says what it offers through `v-context-menu`; the nearest one
 * to what was clicked decides, and where none does the page's own menu opens.
 */

/** A context menu: what it is the menu of, for a screen reader, and what it offers. */
export interface MenuContent {
  label: string;
  commands: PaletteCommand[];
  /** An area of the page whose commands follow these. */
  then?: MenuArea;
}

/**
 * What an element offers: an area of the page's palette commands, or a menu of its own, built
 * when it is asked for, from what was clicked inside it; null leaves it to what holds the element.
 */
export type MenuSource = MenuArea | ((target: Element) => MenuContent | null);

const sources = new WeakMap<Element, MenuSource>();

function setSource(element: Element, { value }: { value: MenuSource }): void {
  sources.set(element, value);
}

/** `v-context-menu="source"`: what right-clicking the element, or anything inside it, offers. */
export const vContextMenu = {
  mounted: setSource,
  updated: setSource,
  unmounted: (element: Element) => void sources.delete(element)
};

/**
 * The menu offered where `target` is, or null for the page's own. A menu built for what was
 * clicked (a value, a line) wins over an area around it, from however far out it is offered:
 * a byte is a byte's even inside the memory panel. Among areas, the nearest decides.
 */
export function menuAt(target: Element): MenuContent | MenuArea | null {
  let area: MenuArea | null = null;
  for (let element: Element | null = target; element; element = element.parentElement) {
    const source = sources.get(element);
    if (source === undefined) continue;
    if (typeof source === 'string') {
      area ??= source;
      continue;
    }
    const content = source(target);
    if (content) return content;
  }
  return area;
}

const AREA_LABELS: Record<MenuArea, string> = {
  page: 'Page',
  program: 'Program',
  history: 'History',
  flags: 'Flags',
  memory: 'Memory',
  stack: 'Stack',
  encoding: 'Machine code'
};

/** The page's commands that an area's menu offers, in the palette's order. */
export function areaCommands(
  commands: readonly PaletteCommand[],
  area: MenuArea
): PaletteCommand[] {
  return commands.filter((command) => command.menus?.includes(area));
}

/**
 * The menu that opens: what was found, followed by the area it names, or an area of the page's
 * commands. The page's own menu ends with the way into the palette, where all the rest is.
 */
export function menuContent(
  found: MenuContent | MenuArea | null,
  pageCommands: readonly PaletteCommand[],
  palette: PaletteCommand
): MenuContent {
  if (found !== null && typeof found === 'object') {
    const then = found.then ? areaCommands(pageCommands, found.then) : [];
    return { label: found.label, commands: [...found.commands, ...then] };
  }
  const area = found ?? 'page';
  const commands = areaCommands(pageCommands, area);
  return {
    label: AREA_LABELS[area],
    commands: area === 'page' ? [...commands, palette] : commands
  };
}

/** The entry of the page's own menu that opens the palette. */
export function paletteEntry(apple: boolean, open: () => void): PaletteCommand {
  return {
    group: 'Commands',
    label: 'Commands…',
    keys: [apple ? '⌘' : 'Ctrl', 'K'],
    // The palette takes the focus; the menu must not take it back as it closes.
    moves: 'focus',
    run: open
  };
}
