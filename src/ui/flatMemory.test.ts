import { describe, expect, it } from 'vitest';
import { PORTS } from '@/core/shared/devices';
import { createIo } from '@/core/shared/state';
import {
  addressAfterKey,
  addressSpace,
  byteLabel,
  byteTip,
  deviceByte,
  flatGridRows,
  formatAddress,
  memoryRows,
  type ShownByte
} from './flatMemory';

describe('byteLabel', () => {
  const format = { prefix: '$', digits: 4 };
  const byte = (value: number | null, region: ShownByte['region']) => ({
    address: 0x200,
    value,
    region
  });

  it('says the address and the value in hex, as the panel shows them', () => {
    expect(byteLabel(format, byte(0x2a, 'ram'), null)).toBe('$0200: 2A');
    expect(byteLabel(format, byte(10, 'code'), null)).toBe('$0200: 0A, machine code');
  });

  it('says that the last instruction wrote it, and whether that changed it', () => {
    expect(byteLabel(format, byte(1, 'ram'), { unchanged: false })).toBe(
      '$0200: 01, written by the last instruction'
    );
    expect(byteLabel(format, byte(1, 'ram'), { unchanged: true })).toBe(
      '$0200: 01, written by the last instruction with the value it held'
    );
  });

  it('says where nothing is wired', () => {
    expect(byteLabel(format, byte(null, null), null)).toBe('$0200: nothing is wired here');
  });
});

describe('byteTip', () => {
  const said = (value: number | null, region: ShownByte['region']) =>
    byteTip({ prefix: '$', digits: 4 }, { address: 0x200, value, region });

  it('says the value in decimal, and what the byte is part of', () => {
    expect(said(16, 'ram')).toBe('$0200 = 16');
    expect(said(16, 'code')).toBe('$0200 = 16, machine code');
    expect(said(16, 'device')).toBe('$0200 = 16, a device');
    expect(said(null, null)).toBe('$0200: nothing is wired here');
  });
});

describe('flat memory', () => {
  it('writes addresses as each architecture does', () => {
    expect(formatAddress({ prefix: '0x', digits: 8 }, 0x10000)).toBe('0x00010000');
    expect(formatAddress({ prefix: '$', digits: 4 }, 0x200)).toBe('$0200');
  });

  it('shows what an input device presents and what an output device was given', () => {
    const io = createIo();
    io.in[PORTS.switches] = 0x42;
    io.out[PORTS.switches] = 0x99;
    io.out[PORTS.leds] = 0x81;
    expect(deviceByte(io, PORTS.switches)).toBe(0x42);
    expect(deviceByte(io, PORTS.leds)).toBe(0x81);
  });

  it('starts at the row the address falls in', () => {
    const rows = memoryRows((address) => ({ address, value: 0, region: 'ram' }), 0x213, 2);
    expect(rows.map((row) => row[0].address)).toEqual([0x210, 0x220]);
    expect(rows[1].at(-1)?.address).toBe(0x22f);
  });

  it('stops at the last address instead of running past it', () => {
    const space = addressSpace({ prefix: '$', digits: 4 });
    const rows = memoryRows(
      (address) => ({ address, value: 0, region: 'ram' }),
      0xfff0,
      4,
      16,
      space
    );
    expect(rows.map((row) => row[0].address)).toEqual([0xffc0, 0xffd0, 0xffe0, 0xfff0]);
    expect(rows.at(-1)?.at(-1)?.address).toBe(0xffff);
  });

  it('holds eight bytes a row when asked to', () => {
    const rows = memoryRows((address) => ({ address, value: 0, region: 'ram' }), 0x21b, 2, 8);
    expect(rows.map((row) => row[0].address)).toEqual([0x218, 0x220]);
    expect(rows[0]).toHaveLength(8);
  });
});

describe('addressAfterKey', () => {
  it('moves a row with the arrows and a screenful with the page keys, inside memory', () => {
    expect(addressAfterKey('ArrowDown', 0x200, 16, 8, 0x10000)).toBe(0x210);
    expect(addressAfterKey('PageDown', 0x200, 16, 8, 0x10000)).toBe(0x280);
    expect(addressAfterKey('ArrowUp', 0, 16, 8, 0x10000)).toBe(0);
    expect(addressAfterKey('PageDown', 0xff80, 16, 8, 0x10000)).toBe(0xff80);
    expect(addressAfterKey('Enter', 0x200, 16, 8, 0x10000)).toBeNull();
  });
});

describe('flatGridRows', () => {
  const format = { prefix: '$', digits: 4 };
  const row: ShownByte[] = [
    { address: 0x600, value: 0xa9, region: 'code' },
    { address: 0x601, value: 0x41, region: 'ram' },
    { address: 0x602, value: null, region: null }
  ];

  it('heads a row with its first address, and points at a byte by its address', () => {
    const [grid] = flatGridRows([row], format, new Map());
    expect(grid.heading).toBe('0600');
    expect(grid.cells.map((cell) => cell.point)).toEqual([0x600, 0x601, 0x602]);
  });

  it('marks machine code, and writes nothing where nothing is wired', () => {
    const [{ cells }] = flatGridRows([row], format, new Map());
    expect(cells.map((cell) => cell.region)).toEqual(['code', null, null]);
    expect(cells[1].char).toBe('A');
    expect(cells[2].char).toBe(' ');
    expect(cells[2].label).toBe('$0602: nothing is wired here');
  });

  it('leaves the tooltip to the write while a byte shows what the last instruction wrote', () => {
    const writes = new Map([[0x601, { before: 0, after: 0x41 }]]);
    const [{ cells }] = flatGridRows([row], format, writes);
    expect(cells[1].tip).toBeUndefined();
    expect(cells[0].tip).toBe(byteTip(format, row[0]));
  });
});
