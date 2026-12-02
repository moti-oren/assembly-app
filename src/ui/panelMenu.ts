import type { MenuContent } from './contextMenu';
import type { PaletteCommand } from './paletteCommand';

/** A sidebar panel as the menu of its header sees it. */
export interface MenuPanel {
  label: string;
  /** Its place among the panels on show, and how many there are. */
  index: number;
  count: number;
  collapsed: boolean;
  closable: boolean;
  /** What closing it is called, where it is more than hiding it. */
  closeLabel?: string;
}

/** What the menu does to the panel, and to the layout of every sidebar. */
export interface PanelActions {
  toggle: () => void;
  close: () => void;
  move: (to: number) => void;
  resetLayout: () => void;
  /** Whether the sidebars are as they first were, with nothing to reset. */
  layoutIsDefault: boolean;
}

/** Whether `target` is in a sidebar panel's header: its title row, or its own buttons. */
export function inPanelHeader(target: Element): boolean {
  if (target.closest('.sidebar-toggle, .sidebar-close')) return true;
  const header = target.closest('.sidebar-section')?.querySelector('[data-slot="card-header"]');
  return header?.contains(target) ?? false;
}

/**
 * The context menu of a sidebar panel's header: what its header does (fold it, close it, move it
 * with Alt and the arrows), and putting every sidebar back as it was.
 */
export function panelMenu(panel: MenuPanel, actions: PanelActions, apple: boolean): MenuContent {
  const { label, index, count, collapsed, closable, closeLabel } = panel;
  const alt = apple ? '⌥' : 'Alt';
  const close: PaletteCommand[] = closable
    ? [
        {
          group: 'Close',
          label: closeLabel ?? 'Close',
          // The focus goes to the header that takes its place; the menu must not take it back.
          moves: 'focus',
          run: actions.close
        }
      ]
    : [];
  const commands: PaletteCommand[] = [
    { group: 'Panel', label: collapsed ? 'Expand' : 'Collapse', run: actions.toggle },
    {
      group: 'Panel',
      label: 'Move up',
      keys: [alt, '↑'],
      disabled: index === 0,
      run: () => actions.move(index - 1)
    },
    {
      group: 'Panel',
      label: 'Move down',
      keys: [alt, '↓'],
      disabled: index >= count - 1,
      run: () => actions.move(index + 1)
    },
    ...close,
    {
      group: 'Layout',
      label: 'Reset the card order and sizes',
      disabled: actions.layoutIsDefault,
      run: actions.resetLayout
    }
  ];
  return { label: `${label} panel`, commands };
}
