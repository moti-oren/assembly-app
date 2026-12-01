import { computed, nextTick, type Ref, type WritableComputedRef } from 'vue';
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
import { useTopicPart, type TopicPart } from './useTopicPart';
import { useTopicReveal } from './useTopicReveal';

/**
 * The other topics as parts of a CPU's page on a desktop: folded under the CPU, with the sidebar
 * of the one gone to in the place of the CPU's. Below a desktop each is a page of its own.
 */
export function useCpuTopics(topics: Readonly<Ref<HTMLElement | null>>) {
  const session = usePageSession();
  const { topic, inPage, showCpuSidebar } = useTopic();
  const startPage = useStartPage();
  const tab = useCpuTab(session.cpu.program);
  const onShow = (): boolean => tab.onShow.value;
  const moments = useTopicMoments(() => session);
  const folds = useTopicFolds(onShow);
  useTopicReveal(topics, folds.current, onShow);

  const host = (id: LinkedTopic): TopicHost => ({
    async reveal(section) {
      folds.open(id);
      await nextTick();
      section()?.scrollIntoView({ block: 'start' });
    },
    showControls: () => {
      topic.value = id;
    }
  });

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

  /** The part whose sidebar takes the place of the CPU's; the start page has the CPU's. */
  const sidebar = computed<TopicPart | null>(() => {
    const { value: current } = folds.current;
    if (!inPage.value || current === 'cpu' || (startPage.shown.value && onShow())) return null;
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
    if (!inPage.value || startPage.shown.value) return [];
    return [
      ...(sidebar.value ? stepCommands(sidebar.value.shown.moment.value, moments.seek) : []),
      ...parts.flatMap((part) => part.commands.value),
      ...stageCommands.value
    ];
  });

  return { inPage, parts, sidebar, sidebarSwitch, commands, seek: moments.seek };
}

export type CpuTopics = ReturnType<typeof useCpuTopics>;
