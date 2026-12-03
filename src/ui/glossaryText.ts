import { GLOSSARY } from './glossary';

/** A piece of a text: plain, or the words of a term (`id` is the term's). */
export interface GlossaryPart {
  text: string;
  id?: string;
}

interface Found {
  start: number;
  end: number;
  id: string;
}

/** What may not stand against a term: a letter, a digit, `_`, `-` or `$` makes it part of a word. */
const WORD = '[\\p{L}\\p{N}_$-]';

function escaped(name: string): string {
  return name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

/**
 * A pattern that finds, at every position, the longest of the names that stands there as a whole
 * word. A lookahead, so that a name overlapping another is found too and the longest can be chosen.
 */
function patternOf(names: readonly string[], flags: string): RegExp | null {
  if (names.length === 0) return null;
  const alternatives = [...names].sort((a, b) => b.length - a.length).map(escaped);
  return new RegExp(`(?<!${WORD})(?=(${alternatives.join('|')})(?!${WORD}))`, `g${flags}u`);
}

const exactIds = new Map<string, string>();
const looseIds = new Map<string, string>();
for (const term of GLOSSARY.filter((each) => each.marked)) {
  for (const name of [term.term, ...(term.forms ?? [])]) {
    if (term.exact) exactIds.set(name, term.id);
    else looseIds.set(name.toLowerCase(), term.id);
  }
}
const EXACT = patternOf([...exactIds.keys()], '');
const LOOSE = patternOf([...looseIds.keys()], 'i');

function foundBy(text: string, pattern: RegExp | null, idOf: (name: string) => string | undefined) {
  const found: Found[] = [];
  for (const match of pattern ? text.matchAll(pattern) : []) {
    const id = idOf(match[1]);
    if (id) found.push({ start: match.index, end: match.index + match[1].length, id });
  }
  return found;
}

/** Where a backtick span is: what stands in code is never a term. */
function codeSpans(text: string): [number, number][] {
  return [...text.matchAll(/`[^`]*`/g)].map((each) => [each.index, each.index + each[0].length]);
}

/** The longest matches first, each kept unless it overlaps one kept already. */
function withoutOverlaps(found: Found[]): Found[] {
  const kept: Found[] = [];
  const longestFirst = [...found].sort(
    (a, b) => b.end - b.start - (a.end - a.start) || a.start - b.start
  );
  for (const each of longestFirst) {
    if (!kept.some((other) => each.start < other.end && other.start < each.end)) kept.push(each);
  }
  return kept;
}

/**
 * Cuts a text into plain parts and the words of terms: only the terms that are marked, as whole
 * words, the first time each stands, and never inside a backtick span. The parts joined are the
 * text again.
 */
export function markTerms(text: string): GlossaryPart[] {
  const spans = codeSpans(text);
  const found = [
    ...foundBy(text, EXACT, (name) => exactIds.get(name)),
    ...foundBy(text, LOOSE, (name) => looseIds.get(name.toLowerCase()))
  ].filter((each) => !spans.some(([from, to]) => each.start < to && from < each.end));
  const seen = new Set<string>();
  const marks = withoutOverlaps(found)
    .sort((a, b) => a.start - b.start)
    .filter((each) => !seen.has(each.id) && seen.add(each.id));

  const parts: GlossaryPart[] = [];
  let at = 0;
  for (const mark of marks) {
    if (mark.start > at) parts.push({ text: text.slice(at, mark.start) });
    parts.push({ text: text.slice(mark.start, mark.end), id: mark.id });
    at = mark.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at) });
  return parts;
}

const MARK = /\[\[([^\][|]+)\|([^\][]+)\]\]/g;

/**
 * Cuts a text in which the terms are marked by hand, `[[id|words]]`, into plain parts and the
 * words of terms, as `markTerms` does for a text in which they are found: a term already marked in
 * the text stands as its plain words, and a mark that is not well formed stays as written.
 */
export function markedParts(text: string): GlossaryPart[] {
  const parts: GlossaryPart[] = [];
  const seen = new Set<string>();
  const plain = (value: string) => {
    if (!value) return;
    const last = parts.at(-1);
    if (last && !last.id) last.text += value;
    else parts.push({ text: value });
  };
  let at = 0;
  for (const match of text.matchAll(MARK)) {
    plain(text.slice(at, match.index));
    const [whole, id, words] = match;
    if (seen.has(id)) plain(words);
    else {
      seen.add(id);
      parts.push({ text: words, id });
    }
    at = match.index + whole.length;
  }
  plain(text.slice(at));
  return parts;
}
