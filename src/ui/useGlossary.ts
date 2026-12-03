import { ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { termById } from './glossary';
import type { GlossaryAreaId } from './glossaryTypes';
import { foldedAfterPress, unfoldedFor } from './glossaryView';
import { useLazyOpen } from './useLazyOpen';

/** Whether the glossary is open, and at which term; the activity bar, the menu, the palette and every marked term open it. */
export const useGlossary = createGlobalState(() => {
  const lazy = useLazyOpen();
  /** The term the glossary opens at; null when it opens at the top. */
  const termId = ref<string | null>(null);
  /** What opened it from a text, which the focus goes back to when it closes. */
  const origin = ref<HTMLElement | null>(null);
  /** The id of the popover that word stood in, whose button the focus goes back to if the popover closed. */
  const popoverId = ref<string | null>(null);

  /** The areas folded; kept while the page is open, never stored. */
  const folded = ref<ReadonlySet<GlossaryAreaId>>(new Set());

  function toggleFold(area: GlossaryAreaId, query: string): void {
    folded.value = foldedAfterPress(folded.value, area, query);
  }

  /** Opens at a term; an id the glossary does not have is ignored. */
  function openAt(id: string, from: HTMLElement | null = null): void {
    if (!termById(id)) return;
    termId.value = id;
    folded.value = unfoldedFor(folded.value, id);
    origin.value = from;
    popoverId.value = from?.closest('[role="dialog"][id]')?.id ?? null;
    lazy.open.value = true;
  }

  /** Opens at the top: the way in that is not a term. */
  function openTop(): void {
    termId.value = null;
    origin.value = null;
    popoverId.value = null;
    lazy.open.value = true;
  }

  return { ...lazy, termId, origin, popoverId, folded, toggleFold, openAt, openTop };
});
