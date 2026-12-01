import { computed, nextTick, watch, type ComputedRef } from 'vue';
import type { CpuMoment } from './cpuMoment';
import { focusTopic } from './pageFocus';
import type { PaletteCommand } from './paletteCommand';
import { SOURCE_SECTION, type TopicSectionInfo } from './topicSections';
import { TOPIC_CHOICES, type LinkedTopic } from './topics';
import { columnCommands, useTopicColumn } from './useTopicColumn';
import type { TopicFolds } from './useTopicFolds';

/** A topic over a CPU's moment, wherever it is shown: on a page of its own or under the CPU. */
export interface TopicView {
  /** The operation on show, on one line. */
  equation: ComputedRef<string>;
  /** Whether the learner changed what the CPU gave. */
  edited: ComputedRef<boolean>;
  /** Whether the CPU's last instruction gave the topic something to show. */
  fromCpu: ComputedRef<boolean>;
  /** Why the CPU's last instruction has nothing to show here, when it has nothing. */
  unavailable: ComputedRef<string | null>;
  /** A quiet remark on what is shown, such as a result the CPU threw away. */
  aside: ComputedRef<string | null>;
  /** The sections of the sidebar under the first. */
  sections: ComputedRef<readonly TopicSectionInfo[]>;
  /** The topic's own palette commands. */
  commands: ComputedRef<PaletteCommand[]>;
  /** Back to the CPU's own values. */
  restore: () => void;
  /** Stops what moves by itself, as the topic goes out of sight. */
  rest?: () => void;
}

/** What a topic asks of where it is shown. */
export interface TopicHost {
  /** Brings a section of its drawing in sight. */
  reveal: (section: () => HTMLElement | null | undefined) => Promise<void>;
  /** Brings its sidebar in sight. */
  showControls: () => void;
}

/** A topic as a part of the CPU's page: folded under it, with a sidebar to take the CPU's place. */
export function useTopicPart(
  topic: LinkedTopic,
  view: TopicView,
  moment: ComputedRef<CpuMoment<unknown>>,
  folds: TopicFolds
) {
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
    topic,
    label,
    column,
    moment,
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
