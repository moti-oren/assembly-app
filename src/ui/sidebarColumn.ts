/** How tall a panel is drawn, and the least it may be. */
interface PanelHeight {
  height: number;
  least: number;
}

/** A line of the column moved by `dy`, with what the panels measured when the move began. */
export interface SashMove<K extends string> {
  above: K;
  below: K;
  dy: number;
  /** How tall every open panel was drawn. */
  heights: ReadonlyMap<K, number>;
}

/**
 * What a page keeps of its sidebar, for the column every page shares: which panels are collapsed,
 * how big each is, and what moving a line between two of them does to that.
 */
export interface SidebarState<K extends string> {
  isCollapsed: (key: K) => boolean;
  toggle: (key: K) => void;
  /** The least an open panel is given. */
  leastOf: (key: K) => number;
  /** Where a panel sits in the pane, as CSS variables (sidebar.css). */
  styleOf: (key: K) => Record<string, string>;
  resize: (move: SashMove<K>) => void;
}

/**
 * The panel above panel `index`, when both are open, so the line between them can move; null
 * when there is no such line.
 */
export function panelAbove<K extends string>(
  keys: readonly K[],
  index: number,
  isCollapsed: (key: K) => boolean
): K | null {
  const above = keys[index - 1];
  if (above === undefined || isCollapsed(above) || isCollapsed(keys[index])) return null;
  return above;
}

/**
 * Moves the line between two neighbouring open panels by `dy` pixels. Their total stays the
 * same, and neither goes below its least height; two panels already that small do not move.
 */
function resizePair(above: PanelHeight, below: PanelHeight, dy: number): [number, number] {
  const total = above.height + below.height;
  const most = total - below.least;
  if (most < above.least) return [above.height, below.height];
  const next = Math.min(Math.max(above.height + dy, above.least), most);
  return [next, total - next];
}

/**
 * The sizes every open panel is left with by a move: each the height it was drawn at, so only the
 * two beside the line change and nothing else in the pane shifts.
 */
export function movedSizes<K extends string>(
  { above, below, dy, heights }: SashMove<K>,
  leastOf: (key: K) => number
): Map<K, number> {
  const panel = (key: K) => ({ height: heights.get(key) ?? 0, least: leastOf(key) });
  const [up, down] = resizePair(panel(above), panel(below), dy);
  return new Map([...heights, [above, up], [below, down]]);
}

/**
 * Where one panel sits in the pane, as CSS variables. Sizes are weights: the open panels share the
 * pane in proportion to them, so the layout follows the window's height. No panel grows past its
 * content, so the room a short one leaves goes to the others. The style sheet applies them only
 * on a wide screen, where the sidebar has a height of its own to share.
 */
export function panelStyle(
  collapsed: boolean,
  size: number,
  least: number
): Record<string, string> {
  if (collapsed) return { '--section-flex': '0 0 auto', '--section-min': 'auto' };
  return {
    '--section-flex': `${size} 1 0px`,
    '--section-min': `${least}px`,
    '--section-max': 'max-content'
  };
}

/** Where a line stands between its two panels: the one above's share of them, in percent. */
export interface SashValue {
  now: number;
  min: number;
  max: number;
}

/** The share the panel above a line has of the two, and the least and the most it can have. */
export function sashValue(above: PanelHeight, below: PanelHeight): SashValue {
  const total = above.height + below.height;
  if (total === 0) return { now: 0, min: 0, max: 0 };
  const share = (height: number): number => Math.round((height / total) * 100);
  const now = share(above.height);
  // Panels drawn smaller than their least height are where they are, whatever the limits say.
  return {
    now,
    min: Math.min(now, share(Math.min(above.least, total))),
    max: Math.max(now, share(Math.max(total - below.least, 0)))
  };
}
