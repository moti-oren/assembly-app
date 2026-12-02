import { computed, nextTick, watch, type Ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import type { LayoutMode } from './layoutMode';
import { focusStage } from './pageFocus';
import { useLayoutMode } from './useLayoutMode';
import { useCpuTab } from './useCpuTab';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/**
 * A phone opens where a program is written, with the CPU a view of its own: there a page in the
 * CPU's place would only hide what its tab names.
 */
export function showsStartPage(onStart: boolean, mode: LayoutMode): boolean {
  return onStart && mode !== 'phone';
}

/** The page the stage shows while no tab is, in place of a CPU that has nothing to show yet. */
export const useStartPage = createGlobalState(() => {
  const mode = useLayoutMode();
  const tabs = useTabs();
  const { goTo } = useTopic();
  const shown = computed(() => showsStartPage(tabs.onStart.value, mode.value));

  /** Makes the blank CPU behind the page a tab, which takes the page's place. */
  function leave(): void {
    tabs.keep();
  }

  /** Leaves it because the CPU was asked for, which takes the focus of the button that is gone. */
  function showCpu(): void {
    leave();
    goTo('cpu');
    void nextTick(focusStage);
  }

  return { shown, leave, showCpu };
});

/**
 * The start page as one CPU's page has it: a page kept out of sight reads the same switches, but
 * only the one on show answers to them. A change by hand to how its stage is drawn (`stage`)
 * leaves the start page, as work in the CPU does.
 */
export function useCpuStartPage(program: Readonly<Ref<unknown>>, stage: () => readonly unknown[]) {
  const { shown, leave } = useStartPage();
  const { onShow } = useCpuTab(program);

  watch(stage, () => {
    if (onShow.value) leave();
  });

  return { startShown: computed(() => shown.value && onShow.value), leaveStart: leave };
}
