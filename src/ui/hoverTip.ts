/**
 * What an element says when pointed at, in the app's one shared tooltip (useHoverTip.ts) rather
 * than a tooltip of its own: for a value, a cell or a text, which there are many of. It stands in
 * the element's `data-tip`, as a native tooltip's would in its `title`.
 */
import { spoken } from './hebrewText';

/** How long the pointer rests before any tooltip opens. */
export const TIP_DELAY = 250;

/** The tip of an element, said to a screen reader too, as a `title` would be (without isolates). */
export function tip(text: string | null | undefined): {
  'data-tip'?: string;
  'aria-description'?: string;
} {
  return text ? { 'data-tip': text, 'aria-description': spoken(text) } : {};
}

/** The whole of a text its element may cut short: shown only while it is cut. */
export function cutTip(text: string | null | undefined): {
  'data-tip'?: string;
  'data-tip-cut'?: string;
} {
  return text ? { 'data-tip': text, 'data-tip-cut': '' } : {};
}

/**
 * The cut tip of a line that, laid out as a row, cuts one of its parts and not itself: it is on
 * the part then (`onPart`), and on the line itself otherwise.
 */
export function partCutTip(
  row: boolean,
  onPart: boolean,
  text: string | null | undefined
): ReturnType<typeof cutTip> {
  return row === onPart ? cutTip(text) : {};
}

/** What the rule below reads of an element. */
interface Tipped {
  dataset: DOMStringMap;
  scrollWidth: number;
  clientWidth: number;
}

/** What an element's tip shows now; null when it has none, or repeats a text in full sight. */
export function shownTip(element: Tipped): string | null {
  const { tip: said, tipCut } = element.dataset;
  if (!said) return null;
  // The widths are read for such a text alone: reading them lays the page out.
  return tipCut !== undefined && element.scrollWidth <= element.clientWidth ? null : said;
}
