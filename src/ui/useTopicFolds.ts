import { computed, ref, watch } from 'vue';
import { afterLeave, afterVisit, isOpen, opened, toggled, type FoldsByHand } from './topicFolds';
import type { LinkedTopic, TopicId } from './topics';
import { useTopic } from './useTopic';

/** Which topics are open under the CPU of a page. A page out of sight (`onShow`) stays as it is. */
export function useTopicFolds(onShow: () => boolean) {
  const { topic, visits } = useTopic();
  const byHand = ref<FoldsByHand>({});
  const current = computed<TopicId>((last) =>
    last === undefined || onShow() ? topic.value : last
  );

  watch([current, visits, onShow], ([now, count, shown], [was, countBefore, wasShown]) => {
    if (count !== countBefore) byHand.value = afterVisit(byHand.value);
    // A page that comes back catches up with a topic gone to from another: nothing was left here.
    else if (now !== was && shown && wasShown) byHand.value = afterLeave(byHand.value, was);
  });

  return {
    current,
    isOpen: (id: LinkedTopic): boolean => isOpen(byHand.value, current.value, id),
    toggle(id: LinkedTopic): void {
      byHand.value = toggled(byHand.value, current.value, id);
    },
    open(id: LinkedTopic): void {
      byHand.value = opened(byHand.value, current.value, id);
    }
  };
}

export type TopicFolds = ReturnType<typeof useTopicFolds>;
