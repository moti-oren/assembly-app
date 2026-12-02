import { computed, nextTick, watch, type ComputedRef } from 'vue';
import { focusTopic } from './pageFocus';
import type { PaletteCommand } from './paletteCommand';
import { SOURCE_SECTION } from './topicSections';
import { TOPIC_CHOICES } from './topics';
import type { CpuMoment } from './cpuMoment';
import type { FoldPart, TopicModel } from './topicModel';
import type { ShownTopic } from './useShownTopic';
import { columnCommands, useTopicColumn } from './useTopicColumn';
import type { TopicFolds } from './useTopicFolds';

/** A topic as a part of the CPU's page: folded under it, with a sidebar to take the CPU's place. */
export function useTopicPart(shown: ShownTopic, folds: TopicFolds) {
  const { topic } = shown;
  const view: TopicModel = shown.view;
  const { label } = TOPIC_CHOICES.find(({ id }) => id === topic)!;
  const column = useTopicColumn(topic, () => [SOURCE_SECTION, ...view.sections.value]);
  const open = computed(() => folds.isOpen(topic));
  const current = computed(() => folds.current.value === topic);
  const toggle = (): void => folds.toggle(topic);

  // What plays in a folded topic would go on out of sight.
  watch(open, (isOpen) => {
    if (!isOpen) view.rest?.();
  });

  return {
    shown,
    topic,
    label,
    column,
    open,
    /** Whether it is the one gone to, whose sidebar stands in the CPU's place. */
    current,
    toggle,
    /** Its one line; values to try are told apart from the CPU's. */
    summary: computed(() =>
      view.fromCpu.value || view.edited.value
        ? view.equation.value
        : `To try: ${view.equation.value}`
    ),
    edited: view.edited,
    restore: view.restore,
    /** The switches of its sidebar's sections, while that is the sidebar. */
    switches: computed(() => (current.value ? column.switches.value : [])),
    /** What the learner sets in it, each to be watched. */
    set: [() => view.edited.value, ...view.set],
    /** The palette commands of the topic itself, and of its sidebar. */
    ownCommands: computed<PaletteCommand[]>(() => [
      ...view.commands.value,
      ...columnCommands(column)
    ]),
    commands: computed<PaletteCommand[]>(() => [
      {
        group: 'Panels',
        label: open.value ? `Fold ${label} under the CPU` : `Open ${label} under the CPU`,
        // Its header takes the focus, also from what is gone with it; the palette must not.
        moves: 'focus',
        run: () => {
          toggle();
          void nextTick(() => focusTopic(topic));
        }
      },
      ...(open.value ? view.commands.value : []),
      ...(current.value ? columnCommands(column) : [])
    ])
  };
}

export type TopicPart = ReturnType<typeof useTopicPart>;

/** The CPU's own section of its page, which folds as the topics under it do. */
export function useCpuPart(
  folds: TopicFolds,
  moment: ComputedRef<CpuMoment<unknown>>
): FoldPart & {
  commands: ComputedRef<PaletteCommand[]>;
} {
  const open = computed(() => folds.isOpen('cpu'));
  const toggle = (): void => folds.toggle('cpu');
  return {
    topic: 'cpu',
    label: 'CPU',
    open,
    current: computed(() => folds.current.value === 'cpu'),
    summary: computed(() => {
      const { instruction, position, total } = moment.value;
      return instruction ? `Step ${position} of ${total}: ${instruction}` : 'Nothing has run yet';
    }),
    edited: computed(() => false),
    switches: computed(() => []),
    toggle,
    restore: () => {},
    commands: computed<PaletteCommand[]>(() => [
      {
        group: 'Panels',
        label: open.value ? 'Fold the CPU' : 'Open the CPU',
        moves: 'focus',
        run: () => {
          toggle();
          void nextTick(() => focusTopic('cpu'));
        }
      }
    ])
  };
}
