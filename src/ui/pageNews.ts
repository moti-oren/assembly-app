import { architectureLabel, type ArchitectureId } from './architectures';
import { spoken } from './hebrewText';
import type { Messages } from './messages';
import type { TopicId } from './topics';

/** Where a topic that was gone to is: a page, a section of the CPU's, or only in the sidebar. */
export type TopicPlace = 'page' | 'section' | 'sidebar';

/** What a screen reader is told when another topic was gone to, in the language of `messages`. */
export function pageSaid(
  topic: TopicId,
  architecture: ArchitectureId,
  place: TopicPlace,
  messages: Messages['topics']
): string {
  const { label, name } = messages.of[topic];
  // The CPU is a page always: the other topics are sections of it.
  const what = topic === 'cpu' && place === 'section' ? 'page' : place;
  return messages.said(label, what, topic === 'cpu' ? architectureLabel(architecture) : name);
}

/** What a screen reader is told when another tab comes on show, or the start page (no tab). */
export function tabSaid(
  tab: { name: string; architecture: ArchitectureId } | undefined,
  messages: Messages['tabs']
): string {
  return spoken(
    tab
      ? messages.strip.said(tab.name, architectureLabel(tab.architecture))
      : messages.strip.saidNew
  );
}
