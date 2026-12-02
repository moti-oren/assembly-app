import { computed, nextTick, watch, type Ref, type WritableComputedRef } from 'vue';
import { stepCommands } from './momentCommands';
import type { PaletteCommand } from './paletteCommand';
import { LINKED_TOPICS, type LinkedTopic } from './topics';
import { useCpuTab } from './useCpuTab';
import { usePageSession } from './usePageSession';
import { useShownTopic } from './useShownTopic';
import { useStageCommands } from './useStageSections';
import { useStartPage } from './useStartPage';
import { useTopic } from './useTopic';
import { useTopicFolds } from './useTopicFolds';
import { useTopicMoments } from './useTopicMoments';
import type { TopicHost } from './topicModel';
import { useCpuPart, useTopicPart, type TopicPart } from './useTopicPart';
import { useTopicReveal } from './useTopicReveal';

/**
 * The sections of a CPU's page on a desktop: the CPU's own, and the other topics under it, with
 * the sidebar of the one gone to in the place of the CPU's. Over the start page going to one
 * changes only the sidebar, until something in it is used. Below a desktop each topic is a page
 * of its own.
 */
export function useCpuTopics(topics: Readonly<Ref<HTMLElement | null>>) {
  const session = usePageSession();
  const { topic, inPage, goTo, showCpuSidebar } = useTopic();
  const startPage = useStartPage();
  const tab = useCpuTab(session.cpu.program);
  const onShow = (): boolean => tab.onShow.value;
  const moments = useTopicMoments(() => session);
  const onStart = (): boolean => startPage.shown.value && onShow();
  const folds = useTopicFolds({ onShow });
  useTopicReveal(topics, folds.current, { onShow, onStart });

  /** Leaves the start page for a topic something was used of, with the CPU under it. */
  function begin(id: LinkedTopic): void {
    if (!inPage.value || !onStart()) return;
    startPage.leave();
    goTo(id);
  }

  const host = (id: LinkedTopic): TopicHost => ({
    async reveal(section) {
      begin(id);
      folds.open(id);
      await nextTick();
      section()?.scrollIntoView({ block: 'start' });
    },
    showControls: () => {
      topic.value = id;
    }
  });

  const cpu = useCpuPart(folds, moments.circuit);
  const parts = LINKED_TOPICS.map((id) =>
    useTopicPart(
      useShownTopic(id, moments, {
        host: host(id),
        follows: () => inPage.value,
        drawn: () => folds.isOpen(id)
      }),
      folds
    )
  );

  for (const { topic: id, set } of parts) watch(set, () => begin(id));

  /** The part whose sidebar takes the place of the CPU's. */
  const sidebar = computed<TopicPart | null>(() => {
    const { value: current } = folds.current;
    if (!inPage.value || current === 'cpu') return null;
    return parts.find((part) => part.topic === current) ?? null;
  });

  /**
   * The switch of a panel of the CPU's sidebar: off while a topic's sidebar is over it, and
   * turning it on brings the CPU's back.
   */
  function sidebarSwitch(shown: Ref<boolean>): WritableComputedRef<boolean> {
    return computed({
      get: () => shown.value && sidebar.value === null,
      set: (wanted) => {
        showCpuSidebar();
        shown.value = wanted;
      }
    });
  }

  const stageCommands = useStageCommands();
  const commands = computed<PaletteCommand[]>(() => {
    if (!inPage.value) return [];
    if (onStart()) return sidebar.value?.ownCommands.value ?? [];
    return [
      ...(sidebar.value ? stepCommands(sidebar.value.shown.moment.value, moments.seek) : []),
      ...cpu.commands.value,
      ...parts.flatMap((part) => part.commands.value),
      ...stageCommands.value
    ];
  });

  return { inPage, cpu, parts, sidebar, sidebarSwitch, commands, seek: moments.seek };
}

export type CpuTopics = ReturnType<typeof useCpuTopics>;
