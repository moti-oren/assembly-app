import { ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { termById } from './glossary';
import { useLazyOpen } from './useLazyOpen';

/** Whether the glossary is open, and at which term; the activity bar, the menu, the palette and every marked term open it. */
export const useGlossary = createGlobalState(() => {
  const lazy = useLazyOpen();
  /** The term the glossary opens at; null when it opens at the top. */
  const termId = ref<string | null>(null);
  /** What opened it from a text, which the focus goes back to when it closes. */
  const origin = ref<HTMLElement | null>(null);

  /** Opens at a term; an id the glossary does not have is ignored. */
  function openAt(id: string, from: HTMLElement | null = null): void {
    if (!termById(id)) return;
    termId.value = id;
    origin.value = from;
    lazy.open.value = true;
  }

  /** Opens at the top: the way in that is not a term. */
  function openTop(): void {
    termId.value = null;
    origin.value = null;
    lazy.open.value = true;
  }

  return { ...lazy, termId, origin, openAt, openTop };
});
