import { nextTick, watch, type Ref } from 'vue';
import { focusStage, focusTopic } from './pageFocus';
import type { TopicId } from './topics';
import { usePreferences } from './usePreferences';
import { useTopic } from './useTopic';

/**
 * Brings the topic gone to (`current`) in sight on the CPU's page, where `topics` holds them, or
 * the CPU from its top; a page that comes back catches up with one gone to from another. The
 * focus goes along, except from a control of the shell, which stays where it is.
 */
export function useTopicReveal(
  topics: Readonly<Ref<HTMLElement | null>>,
  current: Readonly<Ref<TopicId>>,
  onShow: () => boolean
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
    const behavior = calm.value ? 'auto' : 'smooth';
    const held = document.activeElement;
    if (now === 'cpu') {
      topics.value.closest('[data-pane="stage"]')?.scrollTo({ top: 0, behavior });
      if (held === document.body) focusStage();
      return;
    }
    if (visited && !held?.closest('.activity-bar')) focusTopic(now, { preventScroll: true });
    topics.value
      .querySelector(`[data-topic="${now}"]`)
      ?.scrollIntoView({ block: 'start', behavior });
  });
}
