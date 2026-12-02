import { ref } from 'vue';
import { createGlobalState } from '@vueuse/core';

/**
 * Past the closing of the menu the copy was chosen in, which hands the focus back: a screen
 * reader drops what was said just before that.
 */
const AFTER_FOCUS_MS = 500;

/**
 * Copying a text to the clipboard from a menu, and what a screen reader is told of it, since
 * nothing else on the page changes. The copy is made at once, while the choice is still the
 * user's gesture (a browser refuses it later); only what is said waits for the menu to close.
 */
export const useClipboardCopy = createGlobalState(() => {
  const said = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy(text: string, what: string): Promise<void> {
    // Emptied first, so the same copy twice is said twice; an earlier one waiting is not said.
    clearTimeout(timer);
    said.value = '';
    let news: string;
    try {
      await navigator.clipboard.writeText(text);
      news = `Copied ${what}`;
    } catch {
      news = `Could not copy ${what}: the browser refused`;
    }
    // A copy made meanwhile may have finished first: only the last to finish is said.
    clearTimeout(timer);
    timer = setTimeout(() => (said.value = news), AFTER_FOCUS_MS);
  }

  return { said, copy };
});
