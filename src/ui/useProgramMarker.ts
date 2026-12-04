import { onMounted, ref, watch, type Ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import { usePreferences } from './usePreferences';

/** What the marker follows: the list it sits in, and the line the CPU is at. */
interface ProgramMarkerSource {
  list: Ref<HTMLElement | null>;
  finished: () => boolean;
  ip: () => number;
  /** What changes the rows: the program, and where new lines go. */
  rows: () => unknown[];
}

/**
 * The marker over the program's lines that shows where the CPU is: it slides to the line, and the
 * list scrolls to keep the line in sight.
 */
export function useProgramMarker(source: ProgramMarkerSource) {
  /** Where the IP marker sits inside the list; it slides there instead of jumping. */
  const marker = ref<{ top: number; height: number } | null>(null);
  const { calm } = usePreferences();

  function placeMarker(): void {
    const lines = source.list.value;
    const row = lines?.querySelector<HTMLElement>(
      `[data-row="${source.finished() ? 'end' : source.ip()}"]`
    );
    // A row with no height is a panel out of sight (another view of a phone): no marker to draw.
    if (!lines || !row || row.offsetHeight === 0) {
      marker.value = null;
      return;
    }
    marker.value = { top: row.offsetTop, height: row.offsetHeight };

    const bottom = row.offsetTop + row.offsetHeight;
    // With fewer animations asked for, the list jumps to the line instead of sliding there.
    const behavior = calm.value ? 'auto' : 'smooth';
    if (row.offsetTop < lines.scrollTop) {
      lines.scrollTo({ top: row.offsetTop - 4, behavior });
    } else if (bottom > lines.scrollTop + lines.clientHeight) {
      lines.scrollTo({ top: bottom - lines.clientHeight + 4, behavior });
    }
  }

  onMounted(placeMarker);
  // A phone's view coming back into sight gives the rows their height again.
  useResizeObserver(source.list, placeMarker);
  watch(() => [source.ip(), source.finished(), ...source.rows()], placeMarker, { flush: 'post' });

  return marker;
}
