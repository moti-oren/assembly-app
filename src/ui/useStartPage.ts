import { computed, nextTick, watch, type Ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import type { LayoutMode } from './layoutMode';
import { useLayoutMode } from './useLayoutMode';
import { useTabs } from './useTabs';

/**
 * A phone opens where a program is written, with the CPU a view of its own: there a page in the
 * CPU's place would only hide what its tab names.
 */
export function showsStartPage(onStart: boolean, mode: LayoutMode): boolean {
  return onStart && mode !== 'phone';
}

/**
 * Puts the focus on the stage, which stays when the start page goes. A menu or dialog opened from
 * the page hands the focus back to what had it, and by then the page's button may be gone.
 */
export function focusStage(): void {
  document.querySelector<HTMLElement>('[data-pane="stage"]')?.focus();
}

/** The page the stage shows while no tab is, in place of a CPU that has nothing to show yet. */
export const useStartPage = createGlobalState(() => {
  const mode = useLayoutMode();
  const tabs = useTabs();
  const shown = computed(() => showsStartPage(tabs.onStart.value, mode.value));

  /** Makes the blank CPU behind the page a tab, which takes the page's place. */
  function leave(): void {
    tabs.keep();
  }

  /** Leaves it because the CPU was asked for, which takes the focus of the button that is gone. */
  function showCpu(): void {
    leave();
    void nextTick(focusStage);
  }

  return { shown, leave, showCpu };
});

/**
 * The start page as one CPU's page has it. Pages kept out of sight read the same switches, so only
 * the one on show is told apart by its program. A change by hand to what its stage shows (`stage`)
 * leaves the start page, as work in the CPU does.
 */
export function useCpuStartPage(program: Readonly<Ref<unknown>>, stage: () => readonly unknown[]) {
  const { shown, leave } = useStartPage();
  const tabs = useTabs();
  const onShow = computed(() => (tabs.shown.value.cpu.program as Ref<unknown>) === program);

  watch(stage, () => {
    if (onShow.value) leave();
  });

  return { startShown: computed(() => shown.value && onShow.value), leaveStart: leave };
}
