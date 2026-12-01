import type { LinkedTopic, TopicId } from './topics';

/** The topics under the CPU that were opened or folded by hand, over what going to one does. */
export type FoldsByHand = Partial<Record<LinkedTopic, boolean>>;

/** Whether a topic is open: as it was left by hand, or else while it is the one gone to. */
export function isOpen(byHand: FoldsByHand, current: TopicId, topic: LinkedTopic): boolean {
  return byHand[topic] ?? topic === current;
}

/** After the header of a topic was pressed. */
export function toggled(byHand: FoldsByHand, current: TopicId, topic: LinkedTopic): FoldsByHand {
  return { ...byHand, [topic]: !isOpen(byHand, current, topic) };
}

/** After something in a topic was asked for, which must be in sight. */
export function opened(byHand: FoldsByHand, current: TopicId, topic: LinkedTopic): FoldsByHand {
  return isOpen(byHand, current, topic) ? byHand : { ...byHand, [topic]: true };
}

/** After a topic was gone to: what was folded by hand opens again as it is gone to. */
export function afterVisit(byHand: FoldsByHand): FoldsByHand {
  return Object.fromEntries(Object.entries(byHand).filter(([, open]) => open));
}

/** After a topic's sidebar gave way to the CPU's, with the stage left as it was. */
export function afterLeave(byHand: FoldsByHand, from: TopicId): FoldsByHand {
  return from === 'cpu' ? byHand : { ...byHand, [from]: byHand[from] ?? true };
}
