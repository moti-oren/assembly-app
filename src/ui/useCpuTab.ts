import { computed, type Ref } from 'vue';
import { useTabs } from './useTabs';

/**
 * The tab a CPU's page belongs to. Pages are kept out of sight and all read the same tabs, so a
 * page finds its own by its program.
 */
export function useCpuTab(program: Readonly<Ref<unknown>>) {
  const tabs = useTabs();
  const isOwn = ({ cpu }: { cpu: { program: unknown } }): boolean => cpu.program === program;
  return {
    /** Whether this is the CPU on show. */
    onShow: computed(() => isOwn(tabs.shown.value)),
    /** What the tab is called; empty for the blank CPU behind the start page. */
    tabName: computed(() => tabs.tabs.value.find(isOwn)?.name.value ?? '')
  };
}
