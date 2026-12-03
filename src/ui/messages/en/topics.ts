import { TOPIC_CHOICES, TOPIC_PAGES, type LinkedTopic, type TopicId } from '../../topics';

const named = Object.fromEntries(
  TOPIC_CHOICES.map(({ id, label, name, title }) => [id, { label, name, title }])
) as Record<TopicId, { label: string; name: string; title: string }>;

const stages = Object.fromEntries(
  Object.entries(TOPIC_PAGES).map(([id, { stage }]) => [id, stage])
) as Record<LinkedTopic, string>;

/** The words of the topics: their names, the activity bar's own, and what a screen reader is told. */
export const topics = {
  /** Each topic's word on its tab, its name in a sentence and its title. */
  of: named,
  /** What each topic's stage is called, for the phone's view tab. */
  stages,
  barName: 'Topics',
  feedback: 'Feedback',
  sendFeedback: 'Send feedback',
  glossary: 'Glossary',
  settings: 'Settings',
  said: (label: string, place: 'page' | 'section' | 'sidebar', detail: string) =>
    `${label} ${place}: ${detail}`
};
