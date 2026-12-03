import { GLOSSARY, GLOSSARY_AREAS, termById, type GlossaryTerm } from './glossary';
import type { GlossaryAreaId, GlossaryHeTerm } from './glossaryTypes';
import { isolate } from './hebrewText';
import type { Messages } from './messages';

/** A term as the dialog shows it; it only binds these. */
export interface GlossaryEntry {
  id: string;
  /** The name to show: the Hebrew word in Hebrew, the English term otherwise. */
  name: string;
  /** The English term shown beside a Hebrew word; null when the name is the English term. */
  english: string | null;
  /** The line of other names, ready to show; null when there are none. */
  also: string | null;
  text: string;
}

export interface GlossaryGroup {
  id: GlossaryAreaId;
  name: string;
  terms: readonly GlossaryEntry[];
}

type GlossaryMessages = Messages['glossary'];
type HebrewTable = Readonly<Record<string, GlossaryHeTerm>>;

function entryOf(
  term: GlossaryTerm,
  m: GlossaryMessages,
  hebrew: HebrewTable | null
): GlossaryEntry {
  const he = hebrew?.[term.id];
  if (!he) return { id: term.id, name: term.term, english: null, also: null, text: term.text };
  const label = he.he === null ? m.inHebrew : m.alsoCalled;
  return {
    id: term.id,
    name: he.he ?? term.term,
    english: he.he === null ? null : term.term,
    also: he.also ? `${label}: ${he.also}` : null,
    text: he.text
  };
}

function matches(term: GlossaryTerm, needle: string, he: GlossaryHeTerm | undefined): boolean {
  const words = [term.term, ...(term.forms ?? []), he?.text ?? term.text];
  if (he) words.push(...(he.he ? [he.he] : []), ...(he.also ? [he.also] : []));
  return words.some((each) => each.toLowerCase().includes(needle));
}

/**
 * The terms the query finds, by area in the order of the glossary; an area with none is left out.
 * In Hebrew the search reads the Hebrew word, the English term and its forms, the other names and
 * the Hebrew text; in English, the term, its forms and the text.
 */
export function glossaryGroups(
  query: string,
  m: GlossaryMessages,
  hebrew: HebrewTable | null
): GlossaryGroup[] {
  const needle = query.trim().toLowerCase();
  const found = needle
    ? GLOSSARY.filter((each) => matches(each, needle, hebrew?.[each.id]))
    : GLOSSARY;
  return GLOSSARY_AREAS.map(({ id }) => ({
    id,
    name: m.areas[id],
    terms: found.filter((each) => each.area === id).map((each) => entryOf(each, m, hebrew))
  })).filter((group) => group.terms.length > 0);
}

/** Whether the list is being searched; then every area with a match is open and a fold is off. */
export function isSearching(query: string): boolean {
  return query.trim() !== '';
}

/** The folded areas after a press on an area's heading; unchanged while the search holds a query. */
export function foldedAfterPress(
  folded: ReadonlySet<GlossaryAreaId>,
  area: GlossaryAreaId,
  query: string
): ReadonlySet<GlossaryAreaId> {
  if (isSearching(query)) return folded;
  const next = new Set(folded);
  if (!next.delete(area)) next.add(area);
  return next;
}

/**
 * The areas whose terms are listed: all of them while a query is typed, since a fold must not hide
 * a match, and otherwise those not folded.
 */
export function openAreas(
  groups: readonly GlossaryGroup[],
  query: string,
  folded: ReadonlySet<GlossaryAreaId>
): Set<GlossaryAreaId> {
  const searching = isSearching(query);
  return new Set(groups.filter((each) => searching || !folded.has(each.id)).map((each) => each.id));
}

/** The folded areas once a term is opened at: its own area is opened if it was folded. */
export function unfoldedFor(
  folded: ReadonlySet<GlossaryAreaId>,
  termId: string | null
): ReadonlySet<GlossaryAreaId> {
  const area = termId ? termById(termId)?.area : undefined;
  if (!area || !folded.has(area)) return folded;
  const next = new Set(folded);
  next.delete(area);
  return next;
}

/**
 * What a marked term says when pointed at. In English its text; in Hebrew its Hebrew text, led by
 * the English term of a translated one or by the Hebrew name of one that stays English. Undefined
 * for an id that is not a term.
 */
export function glossaryTip(id: string, hebrew: HebrewTable | null): string | undefined {
  const term = termById(id);
  if (!term) return undefined;
  const he = hebrew?.[id];
  if (!he) return term.text;
  const lead = he.he === null ? he.also : term.term;
  return isolate(lead ? `${lead}: ${he.text}` : he.text);
}
