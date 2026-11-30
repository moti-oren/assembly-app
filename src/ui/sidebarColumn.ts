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
  /** How tall the panel above the line would be with all it holds in sight. */
  natural: number;
}

/**
 * What a page keeps of its sidebar, for the column every page shares: which panels are collapsed,
 * how tall each is, and what moving a line between two of them does to that.
 */
export interface SidebarState<K extends string> {
  isCollapsed: (key: K) => boolean;
  toggle: (key: K) => void;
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
export function resizePair(above: PanelHeight, below: PanelHeight, dy: number): [number, number] {
  const total = above.height + below.height;
  const most = total - below.least;
  if (most < above.least) return [above.height, below.height];
  const next = Math.min(Math.max(above.height + dy, above.least), most);
  return [next, total - next];
}
