import { onMounted, shallowRef, watch, type Ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { sashValue, type SashValue, type SidebarState } from './sidebarColumn';

/**
 * Where the line above each panel stands, for a screen reader: a share of the two panels beside
 * it. Measured as the panels change size, since a page's sizes are only weights.
 */
export function useSashValues<K extends string>(
  state: () => SidebarState<K>,
  keys: () => readonly K[],
  uppers: Readonly<Ref<readonly (K | null)[]>>,
  panelOf: (key: K) => HTMLElement | null
): Readonly<Ref<readonly (SashValue | null)[]>> {
  const values = shallowRef<readonly (SashValue | null)[]>([]);
  const panels = shallowRef<HTMLElement[]>([]);

  function measured(key: K) {
    return { height: panelOf(key)?.offsetHeight ?? 0, least: state().leastOf(key) };
  }

  function measure(): void {
    const next = uppers.value.map((upper, index) =>
      upper === null ? null : sashValue(measured(upper), measured(keys()[index]))
    );
    if (JSON.stringify(next) !== JSON.stringify(values.value)) values.value = next;
  }

  useResizeObserver(panels, measure);
  // A panel shown, closed or moved: its element is there only once the column was drawn again.
  function follow(): void {
    panels.value = keys()
      .map(panelOf)
      .filter((panel) => panel !== null);
    measure();
  }
  onMounted(follow);
  watch([keys, uppers], follow, { flush: 'post' });

  return values;
}
