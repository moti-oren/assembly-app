/** Where a bit's column is drawn across the screen. */
export interface BitColumn {
  bit: number;
  left: number;
  right: number;
}

/** Bits next to one another, the highest and the lowest of them. */
export interface BitRange {
  high: number;
  low: number;
}

/** A column a hair over the edge is in sight: columns end between two pixels. */
const SLACK = 1;

/** The bits of a row that are out of sight on each side of what is shown; null for none. */
export function hiddenBits(
  columns: readonly BitColumn[],
  view: { left: number; right: number }
): { left: BitRange | null; right: BitRange | null } {
  return {
    left: rangeOf(columns.filter((column) => column.left < view.left - SLACK)),
    right: rangeOf(columns.filter((column) => column.right > view.right + SLACK))
  };
}

function rangeOf(columns: readonly BitColumn[]): BitRange | null {
  if (columns.length === 0) return null;
  const bits = columns.map((column) => column.bit);
  return { high: Math.max(...bits), low: Math.min(...bits) };
}

/** What of some rows is out of sight, and whether there is anything at all. */
export interface BitScroll {
  scrolls: boolean;
  left: BitRange | null;
  right: BitRange | null;
  /** Scrolled past the column left of the top bit, though every bit is in sight. */
  leadHidden: boolean;
}

/** A button at an end of the rows: what is on it, what it is called, and whether it leads on. */
export interface BitEdge {
  text: string;
  label: string;
  leads: boolean;
}

/** The button at the left end; `lead` is what stands left of the top bit, when something does. */
export function leftEdge(
  { left, leadHidden }: BitScroll,
  width: number,
  lead: string | null
): BitEdge {
  if (left) return rangeEdge(left);
  if (lead && leadHidden) return { text: lead, label: `Show the ${lead}`, leads: true };
  const top = width - 1;
  return { text: `${top}`, label: `Bit ${top}, the top one, is in sight`, leads: false };
}

/** The button at the right end, where the low bits are. */
export function rightEdge({ right }: BitScroll): BitEdge {
  return right ? rangeEdge(right) : { text: '0', label: 'Bit 0 is in sight', leads: false };
}

/** A range as it is written, `31–22`, and as it is said, `bits 31 to 22`. */
function rangeEdge({ high, low }: BitRange): BitEdge {
  if (high === low) return { text: `${high}`, label: `Show bit ${high}`, leads: true };
  return { text: `${high}–${low}`, label: `Show bits ${high} to ${low}`, leads: true };
}
