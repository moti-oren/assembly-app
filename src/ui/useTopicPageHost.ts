import { useStageReveal } from './useStageSections';
import type { TopicHost } from './useTopicPart';
import { useTopicView } from './useTopicView';

/** A topic's own page, as what the topic is shown in. */
export function useTopicPageHost(): TopicHost {
  const reveal = useStageReveal();
  const { showControls } = useTopicView();
  return { reveal: (section) => reveal(section()), showControls };
}
