/**
 * A memory panel's table of bytes as data, the same for every CPU: a row per line of addresses,
 * a cell per byte. Each CPU's panel builds its rows (`x86GridRows`, `flatGridRows`), and
 * `MemoryGrid.vue` draws them.
 */

/** What a byte is part of, drawn on its cell: the program's machine code, or a device. */
export type CellRegion = 'code' | 'device';

/** One byte as the grid draws it; `byte` is the panel's own, which it draws in the cell. */
export interface GridCell<Byte> {
  byte: Byte;
  /** What the panel points at when this byte is pointed at, by the mouse or the focus. */
  point: number;
  /** What a screen reader says of it. */
  label: string;
  /** What it says when pointed at; none while it shows what the last instruction wrote. */
  tip: string | undefined;
  /** The byte as a character in the text beside the bytes. */
  char: string;
  region?: CellRegion | null;
}

/** One row of the grid: where it starts, as its heading says it, and its bytes. */
export interface GridRow<Byte> {
  heading: string;
  cells: GridCell<Byte>[];
}

/**
 * Where the keyboard's stop stands once the grid is drawn again with `after` columns: the same row
 * and column it held with `before`, inside the grid.
 */
export function keptPlace(stop: number, before: number, after: number, rows: number): number {
  if (rows <= 0 || before <= 0 || after <= 0) return 0;
  const row = Math.min(Math.floor(stop / before), rows - 1);
  return row * after + Math.min(stop % before, after - 1);
}

/** The cell at a place of the grid, counted row by row. */
export function cellAt<Byte>(
  rows: readonly GridRow<Byte>[],
  columns: number,
  place: number
): GridCell<Byte> | undefined {
  return rows[Math.floor(place / columns)]?.cells[place % columns];
}

/**
 * What a screen reader is told of the cell under the focus once the grid is drawn again: its label
 * when another byte is in it (the window moved), nothing when it is the same (a step).
 */
export function keptNews<Byte>(
  cell: GridCell<Byte> | undefined,
  pointed: number | null
): string | null {
  return cell && cell.point !== pointed ? cell.label : null;
}
