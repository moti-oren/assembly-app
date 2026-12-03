import { ARCHITECTURE_CHOICES, type ArchitectureId } from './architectures';
import { PHONE_VIEWS } from './layoutMode';
import type { Messages } from './messages';
import { TOPIC_PAGES, TOPIC_VIEWS, type TopicId } from './topics';

/** What the shell around a page says of it: the same shell, worded for the page on show. */
export interface ShellFrame {
  /** Two letters on the header's chip. */
  badge: string;
  /** What the header's one menu below a desktop holds, for a screen reader. */
  menuLabel: string;
  /** The word on a tablet's drawer button, and what the button opens, for a screen reader. */
  drawer: { word: string; label: string };
  /** The views a phone switches between, in the order of their tabs. */
  views: readonly string[];
  viewLabels: Record<string, string>;
  /** The view that shows the sidebar; every other one shows the stage. */
  sidebarView: string;
}

/** The shell's words for the page on show, in the language of `messages`. */
export function shellFrame(
  topic: TopicId,
  architecture: ArchitectureId,
  messages: Messages
): ShellFrame {
  const { header, tabs, topics } = messages;
  if (topic === 'cpu') {
    const badge = ARCHITECTURE_CHOICES.find((choice) => choice.id === architecture)!.badge;
    return {
      badge,
      menuLabel: header.menuLabelCpu,
      drawer: header.drawer.code,
      views: PHONE_VIEWS,
      viewLabels: { code: tabs.views.code, cpu: tabs.views.cpu, memory: tabs.views.memory },
      sidebarView: 'code'
    };
  }
  return {
    badge: TOPIC_PAGES[topic].badge,
    menuLabel: header.menuLabelTopic,
    drawer: header.drawer.controls,
    views: TOPIC_VIEWS,
    viewLabels: { controls: tabs.views.controls, stage: topics.stages[topic] },
    sidebarView: 'controls'
  };
}
