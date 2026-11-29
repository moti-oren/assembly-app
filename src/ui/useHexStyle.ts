import { computed, type ComputedRef } from 'vue';
import { HEX_STYLES, type HexStyle } from './hexNotation';
import { useShownArchitecture } from './useShownArchitecture';

/** How the CPU on show writes hex, which a topic's page follows. */
export function useHexStyle(): ComputedRef<HexStyle> {
  const architecture = useShownArchitecture();
  return computed(() => HEX_STYLES[architecture.value]);
}
