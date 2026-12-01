import { computed, type ComputedRef } from 'vue';
import { HEX_STYLES, type HexStyle } from './hexNotation';
import { usePageArchitecture } from './usePageSession';

/** How the CPU of a page writes hex. */
export function useHexStyle(): ComputedRef<HexStyle> {
  const architecture = usePageArchitecture();
  return computed(() => HEX_STYLES[architecture.value]);
}
