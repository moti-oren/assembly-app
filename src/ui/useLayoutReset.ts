import { computed } from 'vue';
import { usePanelOrder } from './usePanelOrder';
import { useSidebarLayout } from './useSidebarLayout';
import { useTopicSections } from './useTopicSections';

/** Putting the sidebars of every page back in their first order and sizes. */
export function useLayoutReset() {
  const order = usePanelOrder();
  const sizes = useSidebarLayout();
  const topics = useTopicSections();

  const isDefault = computed(
    () => order.isDefault.value && sizes.isDefault.value && topics.isDefault.value
  );

  function reset(): void {
    order.reset();
    sizes.reset();
    topics.reset();
  }

  return { isDefault, reset };
}
