import { describe, expect, it } from 'vitest';
import { keepsNativeMenu, menuPoint, offersNothing, shortcutText } from './menuOpening';

/** An element as the rules read it: what `closest` finds from it. */
function element(matches: string[] = []): Element {
  return {
    closest: (selector: string) =>
      matches.some((each) => selector.split(', ').includes(each)) ? ({} as Element) : null
  } as unknown as Element;
}

describe('keepsNativeMenu', () => {
  it('leaves the browser its menu in a typed field and on a link', () => {
    expect(keepsNativeMenu(element(['textarea']), null)).toBe(true);
    expect(keepsNativeMenu(element(['a[href]']), null)).toBe(true);
  });

  it('leaves it in a text box, but not on a checkbox', () => {
    const field = (type: string): Element =>
      ({ closest: (selector: string) => (selector === 'input' ? { type } : null) }) as Element;
    expect(keepsNativeMenu(field('text'), null)).toBe(true);
    expect(keepsNativeMenu(field('number'), null)).toBe(true);
    expect(keepsNativeMenu(field('checkbox'), null)).toBe(false);
  });

  it('leaves it on selected text, which it offers to copy', () => {
    const target = element();
    const selection = (collapsed: boolean, holds: boolean) =>
      ({ isCollapsed: collapsed, containsNode: () => holds }) as unknown as Selection;
    expect(keepsNativeMenu(target, selection(false, true))).toBe(true);
    expect(keepsNativeMenu(target, selection(false, false))).toBe(false);
    expect(keepsNativeMenu(target, selection(true, true))).toBe(false);
    expect(keepsNativeMenu(target, null)).toBe(false);
  });
});

describe('offersNothing', () => {
  it('holds every menu back inside a dialog or a menu', () => {
    expect(offersNothing(element(['[role="dialog"]']))).toBe(true);
    expect(offersNothing(element(['[role="menu"]']))).toBe(true);
    expect(offersNothing(element())).toBe(false);
  });
});

describe('menuPoint', () => {
  const view = { width: 800, height: 600 };

  it('opens at the pointer', () => {
    expect(menuPoint({ x: 120, y: 340 }, null, view)).toEqual({ x: 120, y: 340 });
  });

  it('opens under the start of what has the focus when the keyboard asked', () => {
    expect(menuPoint({ x: 0, y: 0 }, { left: 100, bottom: 200 }, view)).toEqual({ x: 108, y: 200 });
  });

  it('stays inside the window, even for a list that runs past it', () => {
    expect(menuPoint({ x: 0, y: 0 }, { left: -50, bottom: 2000 }, view)).toEqual({ x: 8, y: 592 });
    expect(menuPoint({ x: 900, y: -5 }, null, view)).toEqual({ x: 792, y: 8 });
  });
});

describe('shortcutText', () => {
  it('joins the keys as each platform writes them', () => {
    expect(shortcutText(['Ctrl', 'K'], false)).toBe('Ctrl+K');
    expect(shortcutText(['⌘', 'K'], true)).toBe('⌘K');
  });
});
