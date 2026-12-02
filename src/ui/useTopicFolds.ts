import { computed, ref, watch } from 'vue';
import { toggled, visited, type OpenSections } from './topicFolds';
import type { TopicId } from './topics';
import type { PageInSight } from './topicModel';
import { usePreferences } from './usePreferences';
import { useTopic } from './useTopic';

/**
 * Which sections of a CPU's page are open: the CPU's own, and the topics under it. A page out of
 * sight (`onShow`) stays as it is, and catches up with the section gone to as it comes back.
 */
export function useTopicFolds({ onShow }: Pick<PageInSight, 'onShow'>) {
  const { topic, visits, cpuAsks } = useTopic();
  const { foldOthers } = usePreferences();
  const open = ref<OpenSections>(visited(['cpu'], topic.value, foldOthers.value));
  const current = computed<TopicId>((last) =>
    last === undefined || onShow() ? topic.value : last
  );

  /** The visit this page has followed. */
  let followed = visits.value;
  watch([visits, onShow], ([count, shown]) => {
    if (!shown || count === followed) return;
    followed = count;
    open.value = visited(open.value, topic.value, foldOthers.value);
  });

  // Something of the CPU's stage was asked for: it has to be in sight.
  watch(cpuAsks, () => {
    if (onShow() && !open.value.includes('cpu')) {
      open.value = visited(open.value, 'cpu', foldOthers.value);
    }
  });

  return {
    current,
    isOpen: (id: TopicId): boolean => open.value.includes(id),
    toggle(id: TopicId): void {
      open.value = toggled(open.value, id, foldOthers.value);
    },
    /** Opens a section something was asked of, as going to it would. */
    open(id: TopicId): void {
      if (!open.value.includes(id)) open.value = visited(open.value, id, foldOthers.value);
    }
  };
}

export type TopicFolds = ReturnType<typeof useTopicFolds>;
