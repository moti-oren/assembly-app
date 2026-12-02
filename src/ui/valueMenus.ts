import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { MenuContent } from './contextMenu';
import type { HexStyle } from './hexNotation';
import type { PaletteCommand } from './paletteCommand';
import type { RegisterValue } from './registerReading';

/**
 * The context menus of a value on the page, a register, a byte of memory or a value on the stack:
 * copying it, and going back to the instruction that wrote it.
 */

/** What these menus do: copy a text, said as `what`, and go to a place in the history. */
export interface ValueActions {
  copy: (text: string, what: string) => void;
  seek: (position: number) => void;
}

/**
 * The number of the last instruction in the history that wrote what `wrote` asks about, which is
 * where to go to see the moment after it ran; null when none did.
 */
export function lastWriter(
  history: readonly ExecutionRecord[],
  wrote: (record: ExecutionRecord) => boolean
): number | null {
  for (let index = history.length - 1; index >= 0; index--) {
    if (wrote(history[index])) return index + 1;
  }
  return null;
}

/** Whether an instruction wrote the byte at `address`. */
export const wroteByte =
  (address: number) =>
  ({ memoryWrites }: ExecutionRecord): boolean =>
    memoryWrites.some((write) => write.address === address);

/** A value in hex as the CPU writes it, with all its digits. */
export function hexText(value: number, bits: number, hex: HexStyle): string {
  return hex(
    (value >>> 0)
      .toString(16)
      .toUpperCase()
      .padStart(Math.ceil(bits / 4), '0')
  );
}

/** Going to the instruction that wrote a value, or why there is none to go to. */
function toWriter(label: string, writer: number | null, seek: (position: number) => void) {
  return {
    group: 'History',
    label: writer === null ? `${label}: nothing in the history did` : `${label} (${writer})`,
    disabled: writer === null,
    run: () => {
      if (writer !== null) seek(writer);
    }
  } satisfies PaletteCommand;
}

/** Copying a text, at once: a browser takes a copy only during the click that asked for it. */
function copying(label: string, text: string, what: string, actions: ValueActions): PaletteCommand {
  return { group: 'Copy', label, run: () => actions.copy(text, what) };
}

/** A register as its menu sees it. */
export interface MenuRegister extends RegisterValue {
  label: string;
  /**
   * The instruction that wrote it last, by its number in the history; undefined for the
   * instruction pointer, which every fetch moves, so that no one instruction is the one.
   */
  writer: number | null | undefined;
  /** Whether the last instruction wrote it, which the storage topic shows. */
  writtenLast: boolean;
}

/** A register's menu: its value copied three ways, the instruction that wrote it, how it is kept. */
export function registerMenu(
  register: MenuRegister,
  hex: HexStyle,
  actions: ValueActions & { showStorage: () => void }
): MenuContent {
  const { label, value, bits, writer, writtenLast } = register;
  const asHex = hexText(value, bits, hex);
  const asDecimal = String(value >>> 0);
  const asBinary = (value >>> 0).toString(2).padStart(bits, '0');
  const kept: PaletteCommand[] = writtenLast
    ? [
        {
          group: 'Topics',
          label: 'Show how it is kept',
          // The storage topic takes the focus; the menu must not take it back as it closes.
          moves: 'focus',
          run: actions.showStorage
        }
      ]
    : [];
  return {
    label: `Register ${label}`,
    commands: [
      copying(`Copy as hex (${asHex})`, asHex, `${label} as hex`, actions),
      copying(`Copy as decimal (${asDecimal})`, asDecimal, `${label} as decimal`, actions),
      copying('Copy as binary', asBinary, `${label} as binary`, actions),
      ...(writer === undefined
        ? []
        : [toWriter('Go to the instruction that wrote it last', writer, actions.seek)]),
      ...kept
    ]
  };
}

/** A byte of memory as its menu sees it; `word` is the CPU's word that starts at it, if any. */
export interface MenuByte {
  address: number;
  value: number | null;
  word: RegisterValue | null;
  writer: number | null;
}

/** A byte's menu: it or the word from it copied, the instruction that wrote it, then the panel's. */
export function byteMenu(byte: MenuByte, hex: HexStyle, actions: ValueActions): MenuContent {
  const { address, value, word, writer } = byte;
  const place = hex(address.toString(16).toUpperCase());
  const asByte = value === null ? null : hexText(value, 8, hex);
  const asWord = word === null ? null : hexText(word.value, word.bits, hex);
  return {
    label: `Byte at ${place}`,
    commands: [
      asByte === null
        ? { group: 'Copy', label: 'Copy the byte: nothing is there', disabled: true, run: () => {} }
        : copying(`Copy the byte (${asByte})`, asByte, `the byte at ${place}`, actions),
      ...(asWord === null
        ? []
        : [copying(`Copy the word from it (${asWord})`, asWord, `the word at ${place}`, actions)]),
      toWriter('Go to the instruction that wrote it last', writer, actions.seek)
    ],
    then: 'memory'
  };
}

/** A value on the stack as its menu sees it: the texts its row shows. */
export interface MenuStackValue {
  value: string;
  label: string;
  writer: number | null;
}

/** A stack value's menu: copying it and going to the instruction that pushed it, then the stack's. */
export function stackMenu(entry: MenuStackValue, actions: ValueActions): MenuContent {
  return {
    label: `Stack value, ${entry.label}`,
    commands: [
      copying(`Copy the value (${entry.value})`, entry.value, 'the value', actions),
      toWriter('Go to the instruction that put it there', entry.writer, actions.seek)
    ],
    then: 'stack'
  };
}

/**
 * The CPU's word that starts at `address`, low byte first as all three CPUs keep it, or null
 * where a byte of it is not memory.
 */
export function wordAt(
  byteAt: (address: number) => number | null,
  address: number,
  bytes: number
): RegisterValue | null {
  let value = 0;
  for (let offset = bytes - 1; offset >= 0; offset--) {
    const byte = byteAt(address + offset);
    if (byte === null) return null;
    value = value * 256 + byte;
  }
  return { value, bits: bytes * 8 };
}
