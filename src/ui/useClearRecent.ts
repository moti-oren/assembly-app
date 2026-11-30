import { ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { focusShownTab } from './pageFocus';

/**
 * Whether the user is asked to confirm clearing the recent programs, and where the focus goes back
 * to: the dialog is always mounted, and the palette leaves nothing focused for it to remember.
 */
export const useClearRecent = createGlobalState(() => {
  const asked = ref(false);
  let opener: HTMLElement | null = null;

  function ask(): void {
    const active = document.activeElement;
    opener = active instanceof HTMLElement && active !== document.body ? active : null;
    asked.value = true;
  }

  /** The focus goes back to what asked, or to the page where that is gone. */
  function giveBack(): void {
    if (opener?.isConnected) opener.focus();
    else focusShownTab();
  }

  return { asked, ask, giveBack };
});
