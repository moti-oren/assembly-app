import { computed, nextTick, ref, watch } from 'vue';
import { createGlobalState } from '@vueuse/core';
import type { LayoutMode } from './layoutMode';
import { useLayoutMode } from './useLayoutMode';
import { useTopic } from './useTopic';

/**
 * A phone opens where a program is written, with the CPU a view of its own: there a page in the
 * CPU's place would only hide what its tab names.
 */
export function showsStartPage(left: boolean, mode: LayoutMode): boolean {
  return !left && mode !== 'phone';
}

/**
 * Puts the focus on the stage, which stays when the start page goes. A menu or dialog opened from
 * the page hands the focus back to what had it, and by then the page's button may be gone.
 */
export function focusStage(): void {
  document.querySelector<HTMLElement>('[data-pane="stage"]')?.focus();
}

/**
 * The page the stage opens with, in place of a CPU that has nothing to show yet. Left once in a
 * visit, for every CPU: it never comes back over a CPU that was seen.
 */
export const useStartPage = createGlobalState(() => {
  const mode = useLayoutMode();
  const { topic } = useTopic();
  const left = ref(false);
  const shown = computed(() => showsStartPage(left.value, mode.value));

  function leave(): void {
    left.value = true;
  }

  /** Leaves it because the CPU was asked for, which takes the focus of the button that is gone. */
  function showCpu(): void {
    leave();
    void nextTick(focusStage);
  }

  // Whoever has seen another topic comes back to the CPU it follows.
  watch(
    topic,
    (id) => {
      if (id !== 'cpu') leave();
    },
    { immediate: true }
  );

  return { shown, leave, showCpu };
});

/**
 * Leaves the start page when a CPU has something to show (`hasWork`), also from the last visit,
 * and when what the stage shows was changed by hand (`stage`).
 */
export function useStartPageEnd(hasWork: () => boolean, stage: () => readonly unknown[]): void {
  const { leave } = useStartPage();
  // At once, so a program from the last visit never shows the start page for a frame.
  watch(
    hasWork,
    (work) => {
      if (work) leave();
    },
    { immediate: true }
  );
  watch(stage, leave);
}
