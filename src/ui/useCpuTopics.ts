import { computed, nextTick, type ComputedRef, type Ref, type WritableComputedRef } from 'vue';
import type { CpuMoment } from './cpuMoment';
import { stepCommands } from './momentCommands';
import type { PaletteCommand } from './paletteCommand';
import type { LinkedTopic } from './topics';
import { useControlView } from './useControlView';
import { useCpuTab } from './useCpuTab';
import { useLogicView } from './useLogicView';
import { useNumbersView } from './useNumbersView';
import { usePageSession } from './usePageSession';
import { useStageCommands } from './useStageSections';
import { useStartPage } from './useStartPage';
import { useStorageView } from './useStorageView';
import { useTopic } from './useTopic';
import { useTopicFolds } from './useTopicFolds';
import { useTopicMoments } from './useTopicMoments';
import { useTopicPart, type TopicHost } from './useTopicPart';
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

  /** A topic's moment, where it is a part of this page. */
  const here =
    <Link>(moment: ComputedRef<CpuMoment<Link>>) =>
    (): CpuMoment<Link> | null =>
      inPage.value ? moment.value : null;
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

  const views = {
    logic: useLogicView(here(moments.circuit), () => folds.isOpen('logic')),
    numbers: useNumbersView(here(moments.numbers)),
    storage: useStorageView(here(moments.registers), host('storage')),
    control: useControlView(here(moments.control), host('control'))
  };
  const parts = {
    logic: useTopicPart('logic', views.logic, moments.circuit, folds),
    numbers: useTopicPart('numbers', views.numbers, moments.numbers, folds),
    storage: useTopicPart('storage', views.storage, moments.registers, folds),
    control: useTopicPart('control', views.control, moments.control, folds)
  };

  /** The topic whose sidebar takes the place of the CPU's; the start page has the CPU's. */
  const sidebar = computed<LinkedTopic | null>(() => {
    const { value: current } = folds.current;
    if (!inPage.value || current === 'cpu' || (startPage.shown.value && onShow())) return null;
    return current;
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
      ...(sidebar.value ? stepCommands(parts[sidebar.value].moment.value, moments.seek) : []),
      ...Object.values(parts).flatMap((part) => part.commands.value),
      ...stageCommands.value
    ];
  });

  return { inPage, views, parts, sidebar, sidebarSwitch, commands, seek: moments.seek };
}

export type CpuTopics = ReturnType<typeof useCpuTopics>;
