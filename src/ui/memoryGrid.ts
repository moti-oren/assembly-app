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
  key: number;
  heading: string;
  cells: GridCell<Byte>[];
}
