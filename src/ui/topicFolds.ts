import type { TopicId } from './topics';

/** The sections of a CPU's page that are open: the CPU's own, and the topics under it. */
export type OpenSections = readonly TopicId[];

const withOne = (open: OpenSections, id: TopicId): OpenSections =>
  open.includes(id) ? open : [...open, id];

/**
 * After a section was gone to, or something in it was asked for: it opens, and with `foldOthers`
 * every other one folds.
 */
export function visited(open: OpenSections, id: TopicId, foldOthers: boolean): OpenSections {
  return foldOthers ? [id] : withOne(open, id);
}

/** After the header of a section was pressed: it folds, or it opens as it would be gone to. */
export function toggled(open: OpenSections, id: TopicId, foldOthers: boolean): OpenSections {
  return open.includes(id) ? open.filter((each) => each !== id) : visited(open, id, foldOthers);
}
