import { architectureLabel, type ArchitectureId } from './architectures';
import { TOPIC_CHOICES, type TopicId } from './topics';

/** Where a topic that was gone to is: a page, a section of the CPU's, or only in the sidebar. */
export type TopicPlace = 'page' | 'section' | 'sidebar';

/** What a screen reader is told when another topic was gone to. */
export function pageSaid(topic: TopicId, architecture: ArchitectureId, place: TopicPlace): string {
  const { label, name } = TOPIC_CHOICES.find((choice) => choice.id === topic)!;
  // The CPU is a page always: the other topics are sections of it.
  const what = topic === 'cpu' && place === 'section' ? 'page' : place;
  return `${label} ${what}: ${topic === 'cpu' ? architectureLabel(architecture) : name}`;
}
