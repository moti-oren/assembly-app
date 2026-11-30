import { computed, nextTick } from 'vue';
import { focusOncePageShown, focusShownTab } from './pageFocus';
import { useShownArchitecture } from './useShownArchitecture';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/**
 * The way from the control topic to the one CPU whose control unit it draws, for a visit that is on
 * another: a tab of its own, with the CPU chosen left as it is.
 */
export function useOpenRiscvTab() {
  const architecture = useShownArchitecture();
  const { openEmpty } = useTabs();
  const { topic } = useTopic();
  /** Whether the CPU on show is another one. */
  const offered = computed(() => architecture.value !== 'rv32');

  function openRiscvTab(): void {
    openEmpty('rv32');
    topic.value = 'cpu';
    // What asked for it goes with the page it was on: the focus goes on to the tab it opened.
    void nextTick(() => focusOncePageShown(focusShownTab));
  }

  return { offered, openRiscvTab };
}
