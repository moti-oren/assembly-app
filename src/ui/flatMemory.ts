import { PORTS, printable } from '@/core/shared/devices';
import type { IoState } from '@/core/shared/state';
import type { GridRow } from './memoryGrid';
import { rowStart, type MemoryColumns } from './memoryColumns';
import { writtenByte, type ByteChange } from './stepDiff';

/**
 * Memory as one flat space of addresses, the way RISC-V and the 6502 see it: no segments, just
 * the code, RAM and the devices at their places in it.
 */

/** What sits at an address. */
export type ByteRegion = 'code' | 'ram' | 'device';

/** One byte as the memory panel shows it; null where nothing is wired. */
export interface ShownByte {
  address: number;
  value: number | null;
  region: ByteRegion | null;
}

export type ByteAt = (address: number) => ShownByte;

/** A place the memory panel jumps to. A stack place shows the top of the stack at the bottom. */
export interface MemoryPlace {
  label: string;
  start: () => number;
  stack?: boolean;
}

/** How addresses are written: 32-bit RISC-V ones as 0x00010000, 16-bit 6502 ones as $0200. */
export interface AddressFormat {
  prefix: string;
  digits: number;
}

export function formatAddress(format: AddressFormat, address: number): string {
  return `${format.prefix}${address.toString(16).toUpperCase().padStart(format.digits, '0')}`;
}

const REGION_NOTES: Record<ByteRegion, string> = {
  code: ', machine code',
  ram: '',
  device: ', a device'
};

/** What a byte says when pointed at: its address, its value in decimal, and what it is part of. */
export function byteTip(format: AddressFormat, { address, value, region }: ShownByte): string {
  const at = formatAddress(format, address);
  if (value === null) return `${at}: nothing is wired here`;
  return `${at} = ${value}${region ? REGION_NOTES[region] : ''}`;
}

/**
 * What a byte is called for a screen reader, which reaches it with the arrows: its address, its
 * value in hex as the panel shows it, what it is part of, and whether the last instruction wrote it.
 */
export function byteLabel(
  format: AddressFormat,
  { address, value, region }: ShownByte,
  written: { unchanged: boolean } | null
): string {
  const at = formatAddress(format, address);
  if (value === null) return `${at}: nothing is wired here`;
  const state = written
    ? written.unchanged
      ? ', written by the last instruction with the value it held'
      : ', written by the last instruction'
    : '';
  const hex = value.toString(16).toUpperCase().padStart(2, '0');
  return `${at}: ${hex}${region ? REGION_NOTES[region] : ''}${state}`;
}

/** The switches are an input: a device byte shows what they present, the others what was written. */
export function deviceByte(io: IoState, port: number): number {
  return port === PORTS.switches ? io.in[port] : io.out[port];
}

/** How many addresses a format can write: 64K for the 6502's four digits, 4G for RISC-V's eight. */
export function addressSpace(format: AddressFormat): number {
  return 16 ** format.digits;
}

/**
 * `count` rows of `columns` bytes, from `start` rounded down to a row. Near the end of the
 * address space (`space`), the rows stop at its last byte rather than run past it.
 */
export function memoryRows(
  byteAt: ByteAt,
  start: number,
  count: number,
  columns: MemoryColumns = 16,
  space = Infinity
): ShownByte[][] {
  const first = Math.max(0, Math.min(rowStart(start, columns), space - count * columns));
  return Array.from({ length: count }, (_, row) =>
    Array.from({ length: columns }, (_, column) => byteAt(first + columns * row + column))
  );
}

/**
 * Where a key in the address box moves the rows on show: a row with the arrows, a screenful
 * with Page Up and Page Down, kept inside the address space. Null for any other key.
 */
export function addressAfterKey(
  key: string,
  start: number,
  columns: number,
  rows: number,
  space: number
): number | null {
  const step: Record<string, number> = {
    ArrowUp: -columns,
    ArrowDown: columns,
    PageUp: -columns * rows,
    PageDown: columns * rows
  };
  if (!(key in step)) return null;
  return Math.max(0, Math.min(space - columns * rows, start + step[key]));
}

/** The rows on show as the memory grid draws them; a byte is pointed at by its address. */
export function flatGridRows(
  rows: readonly ShownByte[][],
  format: AddressFormat,
  writes: ReadonlyMap<number, ByteChange>
): GridRow<ShownByte>[] {
  return rows.map((row) => ({
    key: row[0].address,
    heading: formatAddress({ ...format, prefix: '' }, row[0].address),
    cells: row.map((byte) => ({
      byte,
      point: byte.address,
      label: byteLabel(format, byte, writtenByte(writes, byte.address)),
      tip: writes.has(byte.address) ? undefined : byteTip(format, byte),
      char: byte.value === null ? ' ' : printable(byte.value),
      region: byte.region === 'ram' ? null : byte.region
    }))
  }));
}
