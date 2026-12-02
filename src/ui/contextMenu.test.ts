import { describe, expect, it, vi } from 'vitest';
import {
  areaCommands,
  indexMarkOf,
  markOf,
  menuAt,
  menuContent,
  paletteEntry,
  vContextMenu,
  type MenuContent,
  type MenuSource
} from './contextMenu';
import type { PaletteCommand } from './paletteCommand';

/** An element as the menu reads it: its parent, and what `closest` finds from it. */
function element(parent: Element | null = null, matches: string[] = []): Element {
  return {
    parentElement: parent,
    closest: (selector: string) =>
      matches.some((each) => selector.split(', ').includes(each)) ? ({} as Element) : null
  } as unknown as Element;
}

const given = (el: Element, value: MenuSource): void => vContextMenu.mounted(el, { value });

const command = (label: string, menus?: PaletteCommand['menus']): PaletteCommand => ({
  group: 'Program',
  label,
  menus,
  run: () => {}
});

describe('menuAt', () => {
  it('is the menu of the nearest element that offers one', () => {
    const outer = element();
    const inner = element(outer);
    const target = element(inner);
    given(outer, 'history');
    expect(menuAt(target)).toBe('history');
    const own: MenuContent = { label: 'Line L0', commands: [] };
    given(inner, () => own);
    expect(menuAt(target)).toEqual({ ...own, then: 'history' });
  });

  it('asks the element holding it when a menu of its own says null', () => {
    const outer = element();
    const target = element(outer);
    given(outer, 'program');
    given(target, () => null);
    expect(menuAt(target)).toBe('program');
  });

  it('takes a menu built for what was clicked over a nearer area around it', () => {
    const page = element();
    const panel = element(page);
    const target = element(panel);
    const own: MenuContent = { label: 'Byte', commands: [] };
    given(page, () => own);
    given(panel, 'memory');
    expect(menuAt(target)).toEqual({ ...own, then: 'memory' });
  });

  it('follows a menu of its own with the nearest area around it, unless it names one', () => {
    const section = element();
    const row = element(section);
    const target = element(row);
    given(section, 'register');
    given(row, () => ({ label: 'Row A', commands: [] }));
    expect(menuAt(target)).toEqual({ label: 'Row A', commands: [], then: 'register' });
    given(row, () => ({ label: 'Line L0', commands: [], then: null }));
    expect(menuAt(target)).toEqual({ label: 'Line L0', commands: [], then: null });
  });

  it('takes the nearest of two areas', () => {
    const outer = element();
    const inner = element(outer);
    const target = element(inner);
    given(outer, 'program');
    given(inner, 'encoding');
    expect(menuAt(target)).toBe('encoding');
  });

  it('is null, the page own menu, where nothing offers one', () => {
    const target = element(element());
    expect(menuAt(target)).toBeNull();
  });

  it('forgets an element once it is gone', () => {
    const target = element();
    given(target, 'history');
    vContextMenu.unmounted(target);
    expect(menuAt(target)).toBeNull();
  });

  it('builds a menu from what was clicked inside the element', () => {
    const outer = element();
    const target = element(outer);
    const build = vi.fn(() => null);
    given(outer, build);
    menuAt(target);
    expect(build).toHaveBeenCalledWith(target);
  });
});

describe('menuContent', () => {
  const page = [
    command('Step one line', ['page']),
    command('Undo', ['page', 'history']),
    command('Go back to the start', ['history']),
    command('Clear the program…', ['program']),
    command('Load "Sum"')
  ];
  const palette = paletteEntry(false, () => {});

  it("offers the page's own commands, then the way into the palette", () => {
    const menu = menuContent(null, page, palette);
    expect(menu.label).toBe('Page');
    expect(menu.commands.map(({ label }) => label)).toEqual(['Step one line', 'Undo', 'Commands…']);
  });

  it("offers an area's commands alone, in the palette's order", () => {
    const menu = menuContent('history', page, palette);
    expect(menu.commands.map(({ label }) => label)).toEqual(['Undo', 'Go back to the start']);
  });

  it('follows a menu of its own with the area it names', () => {
    const own = {
      label: 'Instruction 2',
      commands: [command('Go there')],
      then: 'history' as const
    };
    const menu = menuContent(own, page, palette);
    expect(menu.label).toBe('Instruction 2');
    expect(menu.commands.map(({ label }) => label)).toEqual([
      'Go there',
      'Undo',
      'Go back to the start'
    ]);
  });

  it('never offers a command that no menu asked for', () => {
    expect(areaCommands(page, 'program').map(({ label }) => label)).toEqual(['Clear the program…']);
  });
});

describe('paletteEntry', () => {
  it('names the palette with its shortcut, and keeps the focus the palette takes', () => {
    const open = vi.fn();
    const entry = paletteEntry(true, open);
    expect(entry.keys).toEqual(['⌘', 'K']);
    expect(paletteEntry(false, open).keys).toEqual(['Ctrl', 'K']);
    expect(entry.moves).toBe('focus');
    entry.run();
    expect(open).toHaveBeenCalled();
  });
});

describe('markOf', () => {
  /** A target inside an element marked `data-line="RegWrite"`, or inside none. */
  const inside = (mark: string | null) =>
    ({
      closest: () => (mark === null ? null : { getAttribute: () => mark })
    }) as unknown as Element;

  it('reads the mark of the element around what was clicked', () => {
    expect(markOf(inside('RegWrite'), 'data-line')).toBe('RegWrite');
    expect(markOf(inside(null), 'data-line')).toBeNull();
  });

  it('reads a place in a list as a number', () => {
    expect(indexMarkOf(inside('3'), 'data-stop')).toBe(3);
    expect(indexMarkOf(inside('0'), 'data-stop')).toBe(0);
    expect(indexMarkOf(inside(null), 'data-stop')).toBeNull();
  });
});
