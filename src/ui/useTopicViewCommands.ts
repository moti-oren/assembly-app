import { computed, type ComputedRef } from 'vue';
import type { PaletteCommand } from './paletteCommand';
import { useLayoutMode } from './useLayoutMode';
import { useLayoutReset } from './useLayoutReset';
import { columnCommands, type TopicColumn } from './useTopicColumn';
import { useTopicView } from './useTopicView';
import { useWorkbenchView } from './useWorkbenchView';

/**
 * The palette commands of a topic's shell: which view a phone shows, a tablet's drawer, and
 * the sections of the sidebar to close, fold away or put back as they were.
 */
export function useTopicViewCommands(
  stageLabel: () => string,
  column: TopicColumn
): ComputedRef<PaletteCommand[]> {
  const mode = useLayoutMode();
  const { view } = useTopicView();
  const { drawerOpen } = useWorkbenchView();
  const layout = useLayoutReset();

  return computed<PaletteCommand[]>(() => [
    ...(mode.value === 'phone'
      ? [
          {
            group: 'View',
            label:
              view.value === 'stage' ? 'Show the Controls view' : `Show the ${stageLabel()} view`,
            run: () => {
              view.value = view.value === 'stage' ? 'controls' : 'stage';
            }
          }
        ]
      : []),
    ...(mode.value === 'tablet'
      ? [
          {
            group: 'View',
            label: drawerOpen.value ? 'Hide the controls drawer' : 'Show the controls drawer',
            run: () => {
              drawerOpen.value = !drawerOpen.value;
            }
          }
        ]
      : []),
    ...columnCommands(column),
    {
      group: 'Preferences',
      label: 'Reset the card order and sizes',
      disabled: layout.isDefault.value,
      run: layout.reset
    }
  ]);
}
