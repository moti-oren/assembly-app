import { isRecord, sanitizeOrder } from './reorder';

/** What is kept of the topics' sidebars beside what is collapsed. */
export interface TopicLayout {
  /** The order each topic's sections were dragged into, by topic. */
  order: Record<string, string[]>;
  /** How big the sections are whose lines were moved, by name (sectionKey). */
  sizes: Record<string, number>;
  /** The sections closed, by name. */
  closed: string[];
}

/**
 * The least an open section is given: its header and a row, as the shortest one is. One that is
 * only read keeps two of its rows, since it is the one that is cut.
 */
export function leastSection(readOnly: boolean): number {
  return readOnly ? 136 : 84;
}

export function defaultTopicLayout(): TopicLayout {
  return { order: {}, sizes: {}, closed: [] };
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
  const sizes = Object.entries(isRecord(parsed.sizes) ? parsed.sizes : {}).filter(
    (entry): entry is [string, number] =>
      typeof entry[1] === 'number' && Number.isFinite(entry[1]) && entry[1] > 0
  );
  const order = Object.entries(isRecord(parsed.order) ? parsed.order : {}).map(
    ([topic, ids]) => [topic, names(ids)] as const
  );
  return {
    order: Object.fromEntries(order),
    sizes: Object.fromEntries(sizes),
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
 * How big a section is until a line beside it moves. What is set keeps all it holds in sight; what
 * is only read gives its room up first, and scrolls inside itself.
 */
export function firstSize(readOnly: boolean): number {
  return readOnly ? 40 : 400;
}
