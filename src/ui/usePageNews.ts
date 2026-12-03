import { computed, ref, watch, type Ref } from 'vue';
import { useTimeoutFn } from '@vueuse/core';
import { topicHasFocus } from './pageFocus';
import { pageSaid, type TopicPlace } from './pageNews';
import { useLanguage } from './useLanguage';
import { useShownArchitecture } from './useShownArchitecture';
import { useStartPage } from './useStartPage';
import { useTopic } from './useTopic';

/**
 * Past the closing of the menu or palette a page was chosen in, which moves the focus: a screen
 * reader drops what was said just before that.
 */
const AFTER_FOCUS_MS = 500;

/**
 * Says that another topic's page is on show: the shell stays, and so may the focus, so nothing
 * else tells a screen reader. Another tab of the CPU is said by the tabs themselves.
 */
export function usePageNews(): Readonly<Ref<string>> {
  const { topic, inPage } = useTopic();
  const architecture = useShownArchitecture();
  const { messages } = useLanguage();
  const startPage = useStartPage();
  const place = computed<TopicPlace>(() => {
    if (!inPage.value) return 'page';
    return startPage.shown.value ? 'sidebar' : 'section';
  });
  // Empty until a page changes: the one the app opens on is read as any page is.
  const said = ref('');
  const { start } = useTimeoutFn(
    () => {
      const { value: id } = topic;
      // Its header took the focus, which says it.
      if (inPage.value && id !== 'cpu' && topicHasFocus(id)) return;
      said.value = pageSaid(id, architecture.value, place.value, messages.value.topics);
    },
    AFTER_FOCUS_MS,
    { immediate: false }
  );
  // A page passed on the way to another is not said: starting again drops the wait for it.
  watch(topic, () => {
    // Emptied meanwhile, or going away and straight back would leave the text as it was.
    said.value = '';
    start();
  });
  return said;
}
