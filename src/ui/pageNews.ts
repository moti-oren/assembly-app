import { architectureLabel, type ArchitectureId } from './architectures';
import { TOPIC_CHOICES, type TopicId } from './topics';

/** What a screen reader is told when another topic's page comes on show. */
export function pageSaid(topic: TopicId, architecture: ArchitectureId): string {
  const { label, name } = TOPIC_CHOICES.find((choice) => choice.id === topic)!;
  return `${label} page: ${topic === 'cpu' ? architectureLabel(architecture) : name}`;
}
