import type { ComputedRef } from 'vue';
import type { AluLink } from '@/core/aluLink';
import type { ControlLink } from '@/core/controlLink';
import type { NumberLink } from '@/core/numberLink';
import type { RegisterLink } from '@/core/registerLink';
import type { CpuMoment } from './cpuMoment';
import type { LinkedTopic } from './topics';
import { useControlView, type ControlView } from './useControlView';
import { useLogicView, type LogicView } from './useLogicView';
import { useNumbersView, type NumbersView } from './useNumbersView';
import { useStorageView, type StorageView } from './useStorageView';
import type { TopicMoments } from './useTopicMoments';
import type { TopicHost } from './topicModel';

interface Shown<Topic extends LinkedTopic, View, Link> {
  topic: Topic;
  view: View;
  /** The moment of the CPU the topic follows. */
  moment: ComputedRef<CpuMoment<Link>>;
}

/** A topic with its view, wherever it is shown. */
export type ShownTopic =
  | Shown<'logic', LogicView, AluLink>
  | Shown<'numbers', NumbersView, NumberLink>
  | Shown<'storage', StorageView, RegisterLink>
  | Shown<'control', ControlView, ControlLink>;

/** Where a topic is shown. */
interface ShownIn {
  host: TopicHost;
  /** Whether the topic is shown there at all: elsewhere its view follows nothing. */
  follows: () => boolean;
  /** Whether its drawing is on show. */
  drawn: () => boolean;
}

/** Makes the view of a topic over the moments of a CPU. */
export function useShownTopic(
  topic: LinkedTopic,
  { circuit, numbers, registers, control }: TopicMoments,
  { host, follows, drawn }: ShownIn
): ShownTopic {
  const followed =
    <Link>(moment: ComputedRef<CpuMoment<Link>>) =>
    (): CpuMoment<Link> | null =>
      follows() ? moment.value : null;

  switch (topic) {
    case 'logic':
      return { topic, view: useLogicView(followed(circuit), drawn), moment: circuit };
    case 'numbers':
      return { topic, view: useNumbersView(followed(numbers)), moment: numbers };
    case 'storage':
      return { topic, view: useStorageView(followed(registers), host), moment: registers };
    case 'control':
      return { topic, view: useControlView(followed(control), host), moment: control };
  }
}
