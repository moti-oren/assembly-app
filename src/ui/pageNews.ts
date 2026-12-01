import { architectureLabel, type ArchitectureId } from './architectures';
import { TOPIC_CHOICES, type TopicId } from './topics';

/** What a screen reader is told when another topic's page comes on show. */
export function pageSaid(topic: TopicId, architecture: ArchitectureId, inPage: boolean): string {
  const { label, name } = TOPIC_CHOICES.find((choice) => choice.id === topic)!;
  // On a desktop the other topics are parts of the CPU's page, under it.
  const what = inPage && topic !== 'cpu' ? 'section' : 'page';
  return `${label} ${what}: ${topic === 'cpu' ? architectureLabel(architecture) : name}`;
}
