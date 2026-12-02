import { nextTick, ref, shallowRef } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { focusRecentRow, focusShownTab, focusStage } from './pageFocus';
import type { RecentProgram } from './recentPrograms';
import { useTabs } from './useTabs';

/**
 * Whether the user is asked to confirm removing recent programs, which of them, and what the
 * answer does. It keeps where the focus goes back to: the dialog is always mounted, and the
 * palette leaves nothing focused for it to remember.
 */
export const useClearRecent = createGlobalState(() => {
  const asked = ref(false);
  /** The one to remove, or null for the whole list; kept while the dialog closes. */
  const target = shallowRef<RecentProgram | null>(null);
  let opener: HTMLElement | null = null;

  /** Asks about one program, or about the whole list when none is given. */
  function ask(entry?: RecentProgram): void {
    const active = document.activeElement;
    opener = active instanceof HTMLElement && active !== document.body ? active : null;
    target.value = entry ?? null;
    asked.value = true;
  }

  /**
   * Does what was answered, once the dialog has closed. The focus goes back to what asked; where
   * that went with what was removed, to the row that took its place, or to the stage.
   */
  function settle(confirmed: boolean): void {
    if (!confirmed) {
      if (opener?.isConnected) opener.focus();
      else focusShownTab();
      return;
    }
    const { recentPrograms, forgetRecent, clearRecent } = useTabs();
    const one = target.value;
    const place = recentPrograms.value.findIndex(({ id }) => id === one?.id);
    if (one) forgetRecent(one.id);
    else clearRecent();
    void nextTick(() => {
      if (opener?.isConnected) opener.focus();
      else if (one) focusRecentRow(place);
      else focusStage();
    });
  }

  return { asked, target, ask, settle };
});
