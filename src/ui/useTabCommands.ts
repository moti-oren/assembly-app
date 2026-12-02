import { computed, nextTick, type ComputedRef } from 'vue';
import { architectureLabel } from './architectures';
import { focusShownTab } from './pageFocus';
import type { PaletteCommand } from './paletteCommand';
import { RECENT_SHOWN } from './recentPrograms';
import { othersOf, rightOf } from './tabList';
import { useClearRecent } from './useClearRecent';
import { useLayoutMode } from './useLayoutMode';
import { useOpenProgram } from './useOpenProgram';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/** Runs a command that changes the page: what had the focus may be gone, so the tab takes it. */
export function thenFocus(run: () => void): Pick<PaletteCommand, 'moves' | 'run'> {
  return {
    moves: 'focus',
    run: () => {
      run();
      void nextTick(focusShownTab);
    }
  };
}

/** The commands the palette and the strip's menus share: opening and closing tabs. */
export function useSharedTabCommands() {
  const tabs = useTabs();
  const { topic } = useTopic();

  const newTab = (): PaletteCommand => ({
    group: 'Tabs',
    label: 'New tab',
    keywords: 'open start page',
    disabled: tabs.onStart.value && topic.value === 'cpu',
    ...thenFocus(() => {
      tabs.show(null);
      topic.value = 'cpu';
    })
  });

  const reopen = (): PaletteCommand => {
    const closed = tabs.closed.value.at(-1);
    return {
      group: 'Tabs',
      label: closed ? `Reopen the closed tab "${closed.name.value}"` : 'Reopen the closed tab',
      keywords: 'undo close',
      disabled: !closed,
      ...thenFocus(() => tabs.reopen())
    };
  };

  /** Closing the tab `id` (none: nothing to close), the others, or those to its right. */
  function closing(id: string | null, group: string): PaletteCommand[] {
    const ids = tabs.tabs.value.map((tab) => tab.id);
    const others = id === null ? [] : othersOf(ids, id);
    const right = id === null ? [] : rightOf(ids, id);
    return [
      {
        group,
        label: 'Close the tab',
        disabled: id === null,
        ...thenFocus(() => id !== null && tabs.close(id))
      },
      {
        group,
        label: 'Close the other tabs',
        disabled: others.length === 0,
        ...thenFocus(() => id !== null && tabs.closeAll(others, id))
      },
      {
        group,
        label: 'Close the tabs to the right',
        disabled: right.length === 0,
        ...thenFocus(() => id !== null && tabs.closeAll(right, id))
      }
    ];
  }

  return { newTab, reopen, closing };
}

/** The palette commands of the tabs, which every page offers: any of them shows a tab's work. */
export function useTabCommands(): ComputedRef<PaletteCommand[]> {
  const tabs = useTabs();
  const { openRecent } = useOpenProgram();
  const mode = useLayoutMode();
  const { ask: askClearRecent } = useClearRecent();
  const { newTab, reopen, closing } = useSharedTabCommands();

  return computed<PaletteCommand[]>(() => {
    const open = tabs.tabs.value;
    const active = tabs.activeId.value;
    return [
      newTab(),
      {
        group: 'Tabs',
        label: 'Next tab',
        keys: ['Alt', 'PgDn'],
        disabled: open.length === 0,
        ...thenFocus(() => tabs.step(1))
      },
      {
        group: 'Tabs',
        label: 'Previous tab',
        keys: ['Alt', 'PgUp'],
        disabled: open.length === 0,
        ...thenFocus(() => tabs.step(-1))
      },
      ...closing(active, 'Tabs'),
      reopen(),
      // A phone has no strip to type the name in.
      ...(mode.value === 'phone'
        ? []
        : [
            {
              group: 'Tabs',
              label: 'Rename the tab…',
              disabled: active === null,
              // The name's field takes the focus; the palette must not take it back as it closes.
              moves: 'focus' as const,
              run: () => {
                tabs.renamingId.value = active;
              }
            }
          ]),
      ...open
        .filter(({ id }) => id !== active)
        .map((tab) => ({
          group: 'Tabs',
          label: `Go to the tab "${tab.name.value}" (${architectureLabel(tab.architecture)})`,
          ...thenFocus(() => tabs.show(tab.id))
        })),
      {
        group: 'Recent programs',
        label: 'Clear the recent programs…',
        keywords: 'delete remove history list',
        disabled: tabs.recentPrograms.value.length === 0,
        // The dialog takes focus; the palette must not take it back as it closes.
        moves: 'focus' as const,
        run: askClearRecent
      },
      ...tabs.recentPrograms.value.slice(0, RECENT_SHOWN).map((entry) => ({
        group: 'Recent programs',
        label: `Open "${entry.name}" (${architectureLabel(entry.architecture)})`,
        ...thenFocus(() => openRecent(entry))
      }))
    ];
  });
}
