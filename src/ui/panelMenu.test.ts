import { describe, expect, it, vi } from 'vitest';
import { inPanelHeader, panelMenu, type MenuPanel, type PanelActions } from './panelMenu';

const panel = (over: Partial<MenuPanel> = {}): MenuPanel => ({
  label: 'History',
  index: 1,
  count: 3,
  collapsed: false,
  closable: false,
  ...over
});

function actions(over: Partial<PanelActions> = {}): PanelActions {
  return {
    toggle: vi.fn(),
    close: vi.fn(),
    move: vi.fn(),
    resetLayout: vi.fn(),
    layoutIsDefault: false,
    ...over
  };
}

const labels = (menu: ReturnType<typeof panelMenu>) => menu.commands.map(({ label }) => label);

describe('panelMenu', () => {
  it("offers what the panel's header does, and putting the sidebars back", () => {
    const menu = panelMenu(panel(), actions(), false);
    expect(menu.label).toBe('History panel');
    expect(labels(menu)).toEqual([
      'Collapse',
      'Move up',
      'Move down',
      'Reset the card order and sizes'
    ]);
  });

  it('expands a folded panel, and closes one that can be closed, by the name of closing it', () => {
    const menu = panelMenu(
      panel({ collapsed: true, closable: true, closeLabel: 'Leave the challenge' }),
      actions(),
      false
    );
    expect(labels(menu)).toContain('Expand');
    expect(labels(menu)).toContain('Leave the challenge');
  });

  it('moves the panel one place up or down, and no further than the ends', () => {
    const done = actions();
    const menu = panelMenu(panel(), done, false);
    menu.commands.find(({ label }) => label === 'Move up')?.run();
    menu.commands.find(({ label }) => label === 'Move down')?.run();
    expect(done.move).toHaveBeenNthCalledWith(1, 0);
    expect(done.move).toHaveBeenNthCalledWith(2, 2);
    const first = panelMenu(panel({ index: 0 }), actions(), false);
    const last = panelMenu(panel({ index: 2 }), actions(), false);
    expect(first.commands.find(({ label }) => label === 'Move up')?.disabled).toBe(true);
    expect(last.commands.find(({ label }) => label === 'Move down')?.disabled).toBe(true);
  });

  it('has nothing to reset while the sidebars are as they first were', () => {
    const menu = panelMenu(panel(), actions({ layoutIsDefault: true }), false);
    expect(menu.commands.at(-1)?.disabled).toBe(true);
  });
});

describe('inPanelHeader', () => {
  /** A target inside a panel, in its header or its body. */
  function target(inHeader: boolean, onButton = false): Element {
    const header = { contains: () => inHeader };
    const section = { querySelector: () => header };
    return {
      closest: (selector: string) =>
        selector === '.sidebar-section' ? section : onButton ? ({} as Element) : null
    } as unknown as Element;
  }

  it("is the panel's title row and its own buttons, not what the panel holds", () => {
    expect(inPanelHeader(target(true))).toBe(true);
    expect(inPanelHeader(target(false, true))).toBe(true);
    expect(inPanelHeader(target(false))).toBe(false);
  });
});
