import { nextTick, watch, type Ref } from 'vue';
import { focusSidebar, focusStage, focusTopic, staysPut } from './pageFocus';
import type { TopicId } from './topics';
import type { PageInSight } from './topicModel';
import { usePreferences } from './usePreferences';
import { useTopic } from './useTopic';

/**
 * Brings the topic gone to (`current`) in sight on the CPU's page, where `topics` holds them, or
 * the CPU from its top; a page that comes back catches up with one gone to from another. The
 * focus goes along, except from the activity bar and from the topic's own sidebar, which stay
 * where they are. Over the start page (`onStart`) only the sidebar has changed.
 */
export function useTopicReveal(
  topics: Readonly<Ref<HTMLElement | null>>,
  current: Readonly<Ref<TopicId>>,
  { onShow, onStart }: PageInSight
): void {
  const { visits } = useTopic();
  const { calm } = usePreferences();

  watch([visits, current, onShow], async ([count, now, shown], [countBefore, was, wasShown]) => {
    const cameBack = shown && !wasShown && now !== was && now !== 'cpu';
    const visited = shown && wasShown && count !== countBefore;
    if (!cameBack && !visited) return;
    await nextTick();
    // Below a desktop the topics are pages of their own.
    if (!topics.value) return;
    const held = document.activeElement;
    if (onStart()) {
      if (!staysPut(held)) focusSidebar();
      return;
    }
    const behavior = calm.value ? 'auto' : 'smooth';
    if (now === 'cpu') {
      topics.value.closest('[data-pane="stage"]')?.scrollTo({ top: 0, behavior });
      if (held === document.body) focusStage();
      return;
    }
    if (visited && !staysPut(held)) focusTopic(now, { preventScroll: true });
    topics.value
      .querySelector(`[data-topic="${now}"]`)
      ?.scrollIntoView({ block: 'start', behavior });
  });
}
