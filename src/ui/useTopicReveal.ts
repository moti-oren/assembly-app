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
  const { calm, foldOthers } = usePreferences();

  watch([visits, current, onShow], async ([count, now, shown], [countBefore, was, wasShown]) => {
    const cameBack = shown && !wasShown && now !== was && now !== 'cpu';
    const visited = shown && wasShown && count !== countBefore;
    if (!cameBack && !visited) return;
    await nextTick();
    // Below a desktop the topics are pages of their own.
    if (!topics.value) return;
    const held = document.activeElement;
    // A section that folded took what held the focus with it: it goes to the one gone to.
    const lost = held !== null && held !== document.body && !held.checkVisibility();
    if (onStart()) {
      if (!staysPut(held)) focusSidebar();
      return;
    }
    const behavior = calm.value ? 'auto' : 'smooth';
    const stage = topics.value.closest('[data-pane="stage"]');
    // With one section open, those above it are lines: from the top, all are in sight.
    if (now === 'cpu' || foldOthers.value) stage?.scrollTo({ top: 0, behavior });
    if (now === 'cpu') {
      if (held === document.body || lost) focusStage();
      return;
    }
    if ((visited && !staysPut(held)) || lost) focusTopic(now, { preventScroll: true });
    if (foldOthers.value) return;
    topics.value
      .querySelector(`[data-topic="${now}"]`)
      ?.scrollIntoView({ block: 'start', behavior });
  });
}
