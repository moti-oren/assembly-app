import { computed, type ComputedRef } from 'vue';
import type { ArchitectureId } from './architectures';
import { useTabs } from './useTabs';

/** The architecture of the CPU on show: the tab's own, or the blank one's behind the start page. */
export function useShownArchitecture(): ComputedRef<ArchitectureId> {
  const { shown } = useTabs();
  return computed(() => shown.value.architecture);
}
