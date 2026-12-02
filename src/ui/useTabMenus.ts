import { ARCHITECTURE_CHOICES } from './architectures';
import type { MenuContent } from './contextMenu';
import type { PaletteCommand } from './paletteCommand';
import { thenFocus, useSharedTabCommands } from './useTabCommands';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/** The context menus of the strip of tabs: of one tab, and of the strip around the tabs. */
export function useTabMenus() {
  const tabs = useTabs();
  const { topic } = useTopic();
  const { newTab, reopen, closing } = useSharedTabCommands();

  function tabMenu(id: string): MenuContent {
    const name = tabs.tabs.value.find((tab) => tab.id === id)?.name.value ?? '';
    const commands: PaletteCommand[] = [
      {
        group: 'Tab',
        label: 'Rename…',
        // The name's field takes the focus; the menu must not take it back as it closes.
        moves: 'focus',
        run: () => {
          tabs.renamingId.value = id;
        }
      },
      ...closing(id, 'Close'),
      { ...reopen(), group: 'Reopen' }
    ];
    return { label: `Tab ${name}`, commands };
  }

  function stripMenu(): MenuContent {
    const empty = ARCHITECTURE_CHOICES.map(({ id, label }) => ({
      group: 'New',
      label: `New ${label} tab`,
      // A new tab is the start page, here over a blank CPU of this kind.
      ...thenFocus(() => {
        tabs.show(null);
        topic.value = 'cpu';
        tabs.chooseCpu(id);
      })
    }));
    return {
      label: 'Tabs',
      commands: [{ ...newTab(), group: 'New' }, ...empty, { ...reopen(), group: 'Reopen' }]
    };
  }

  return { tabMenu, stripMenu };
}
