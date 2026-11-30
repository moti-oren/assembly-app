import { isRecord, sanitizeOrder } from './reorder';

/** What is kept of the topics' sidebars beside what is collapsed. */
export interface TopicLayout {
  /** The order each topic's sections were dragged into, by topic. */
  order: Record<string, string[]>;
  /** The sections made shorter than what they hold, by name (sectionKey). */
  heights: Record<string, number>;
  /** The sections closed, by name. */
  closed: string[];
}

/** The least a section can be dragged down to: its header and a row or two. */
const LEAST_SECTION_HEIGHT = 96;

export function defaultTopicLayout(): TopicLayout {
  return { order: {}, heights: {}, closed: [] };
}

function names(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((each): each is string => typeof each === 'string'))];
}

/** Anything unreadable in storage falls back to the defaults. */
export function readTopicLayout(raw: string): TopicLayout {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = null;
  }
  if (!isRecord(parsed)) return defaultTopicLayout();
  const heights = Object.entries(isRecord(parsed.heights) ? parsed.heights : {}).filter(
    (entry): entry is [string, number] =>
      typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] > 0
  );
  const order = Object.entries(isRecord(parsed.order) ? parsed.order : {}).map(
    ([topic, ids]) => [topic, names(ids)] as const
  );
  return {
    order: Object.fromEntries(order),
    heights: Object.fromEntries(heights),
    closed: names(parsed.closed)
  };
}

/**
 * A topic's whole order: the stored one, with the sections it lacks after it. A stored section
 * the topic does not have just now (one only some operations have) keeps its place.
 */
export function wholeOrder(stored: readonly string[], ids: readonly string[]): string[] {
  return sanitizeOrder(stored, [...ids, ...stored.filter((id) => !ids.includes(id))]);
}

/**
 * Where a section sits in the pane, as CSS variables: as tall as what it holds, with the pane
 * scrolling them all, until it is made shorter; then it scrolls inside itself.
 */
export function topicSectionStyle(
  collapsed: boolean,
  height: number | undefined
): Record<string, string> {
  if (collapsed || height === undefined) {
    return {
      '--section-flex': '0 0 auto',
      '--section-min': 'auto',
      '--section-overflow': 'visible'
    };
  }
  return {
    '--section-flex': `0 0 ${height}px`,
    '--section-min': `${LEAST_SECTION_HEIGHT}px`,
    '--section-max': 'max-content'
  };
}

/**
 * How tall a section is after the line under it moved by `dy`: never taller than what it holds,
 * which is no height of its own (undefined), so it follows what it holds again.
 */
export function movedHeight(height: number, natural: number, dy: number): number | undefined {
  const next = Math.max(height + dy, LEAST_SECTION_HEIGHT);
  return next >= natural ? undefined : next;
}
