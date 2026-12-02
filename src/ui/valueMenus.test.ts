import { describe, expect, it, vi } from 'vitest';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import { HEX_STYLES } from './hexNotation';
import {
  byteMenu,
  hexText,
  lastWriter,
  registerMenu,
  stackMenu,
  wordAt,
  wroteByte,
  type ValueActions
} from './valueMenus';

const record = (addresses: number[]) =>
  ({
    memoryWrites: addresses.map((address) => ({ address, before: 0, after: 1 }))
  }) as never as ExecutionRecord;

function actions(): ValueActions & { showStorage: () => void } {
  return { copy: vi.fn(), seek: vi.fn(), showStorage: vi.fn() };
}

const labels = (commands: { label: string }[]) => commands.map(({ label }) => label);

describe('lastWriter', () => {
  it('is the number of the last instruction that wrote it, counted from 1', () => {
    const history = [record([0x10]), record([0x20]), record([0x10])];
    expect(lastWriter(history, wroteByte(0x10))).toBe(3);
    expect(lastWriter(history, wroteByte(0x20))).toBe(2);
    expect(lastWriter(history, wroteByte(0x30))).toBeNull();
  });
});

describe('hexText', () => {
  it('writes every digit, in the notation of the CPU', () => {
    expect(hexText(10, 32, HEX_STYLES.rv32)).toBe('0x0000000A');
    expect(hexText(0x2a, 8, HEX_STYLES.mos6502)).toBe('$2A');
    expect(hexText(-1, 16, HEX_STYLES.rv32)).toBe('0xFFFFFFFF');
  });
});

describe('registerMenu', () => {
  const register = { label: 'a0 (x10)', value: 10, bits: 32, writer: 4, writtenLast: false };

  it('copies the value three ways and goes to the instruction that wrote it', () => {
    const done = actions();
    const menu = registerMenu(register, HEX_STYLES.rv32, done);
    expect(menu.label).toBe('Register a0 (x10)');
    expect(labels(menu.commands)).toEqual([
      'Copy as hex (0x0000000A)',
      'Copy as decimal (10)',
      'Copy as binary',
      'Go to the instruction that wrote it last (4)'
    ]);
    menu.commands[2].run();
    expect(done.copy).toHaveBeenCalledWith(
      '00000000000000000000000000001010',
      'a0 (x10) as binary'
    );
    menu.commands[3].run();
    expect(done.seek).toHaveBeenCalledWith(4);
  });

  it('says when nothing in the history wrote it', () => {
    const menu = registerMenu({ ...register, writer: null }, HEX_STYLES.rv32, actions());
    const go = menu.commands[3];
    expect(go.disabled).toBe(true);
    expect(go.label).toBe('Go to the instruction that wrote it last: nothing in the history did');
  });

  it('sends no one to a writer of the instruction pointer, which every fetch moves', () => {
    const menu = registerMenu({ ...register, writer: undefined }, HEX_STYLES.rv32, actions());
    expect(labels(menu.commands).some((label) => label.startsWith('Go to'))).toBe(false);
  });

  it('shows how it is kept only when the last instruction wrote it', () => {
    const done = actions();
    const menu = registerMenu({ ...register, writtenLast: true }, HEX_STYLES.rv32, done);
    menu.commands.at(-1)?.run();
    expect(menu.commands.at(-1)?.label).toBe('Show how it is kept');
    expect(done.showStorage).toHaveBeenCalled();
  });
});

describe('byteMenu', () => {
  it("copies the byte and the word from it, then offers the memory panel's commands", () => {
    const done = actions();
    const byte = { address: 0x10, value: 0x34, word: { value: 0x1234, bits: 16 }, writer: 2 };
    const menu = byteMenu(byte, HEX_STYLES.x86, done);
    expect(menu.label).toBe('Byte at 10h');
    expect(menu.then).toBe('memory');
    expect(labels(menu.commands)).toEqual([
      'Copy the byte (34h)',
      'Copy the word from it (1234h)',
      'Go to the instruction that wrote it last (2)'
    ]);
  });

  it('has nothing to copy where no memory is', () => {
    const menu = byteMenu(
      { address: 0, value: null, word: null, writer: null },
      HEX_STYLES.rv32,
      actions()
    );
    expect(menu.commands[0].disabled).toBe(true);
    expect(labels(menu.commands)).not.toContain('Copy the word from it');
  });
});

describe('stackMenu', () => {
  it('copies the value as its row shows it and goes to the instruction that pushed it', () => {
    const done = actions();
    const menu = stackMenu({ value: '0005h', label: 'AX', writer: 3 }, done);
    expect(menu.label).toBe('Stack value, AX');
    expect(menu.then).toBe('stack');
    menu.commands[0].run();
    expect(done.copy).toHaveBeenCalledWith('0005h', 'the value');
    menu.commands[1].run();
    expect(done.seek).toHaveBeenCalledWith(3);
  });
});

describe('wordAt', () => {
  const bytes: Record<number, number> = { 0: 0x34, 1: 0x12, 2: 0x78, 3: 0x56 };
  const byteAt = (address: number) => bytes[address] ?? null;

  it('reads the low byte first', () => {
    expect(wordAt(byteAt, 0, 2)).toEqual({ value: 0x1234, bits: 16 });
    expect(wordAt(byteAt, 0, 4)).toEqual({ value: 0x56781234, bits: 32 });
  });

  it('is none where a byte of it is not memory', () => {
    expect(wordAt(byteAt, 3, 2)).toBeNull();
  });
});
