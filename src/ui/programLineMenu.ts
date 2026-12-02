import { formatLabel } from '@/core/shared/program';
import type { MenuContent } from './contextMenu';
import type { PaletteCommand } from './paletteCommand';
import { lockNote } from './programLock';

/** One program line as its context menu sees it. */
export interface MenuLine {
  index: number;
  /** How many lines the program has. */
  length: number;
  /** Lines at the top given by a challenge. */
  locked: number;
  /** Line new instructions are inserted before; null = the end. */
  insertAt: number | null;
  /** Whether the line has machine code to take apart. */
  hasCode: boolean;
}

/** What the menu does to the line; each moves the focus where the line's own buttons would. */
export interface LineActions {
  edit: () => void;
  moveUp: () => void;
  moveDown: () => void;
  insertAbove: () => void;
  inspect: () => void;
  remove: () => void;
}

/**
 * The context menu of a program line: what its own menu offers, each named with why it is not on
 * offer where a challenge locks the line.
 */
export function programLineMenu(line: MenuLine, actions: LineActions, apple: boolean): MenuContent {
  const { index, length, locked, insertAt, hasCode } = line;
  const alt = apple ? '⌥' : 'Alt';
  /** A command on the line, named with the lock that holds it back; `off` for any other reason. */
  const on = (label: string, by: number, off = false): { label: string; disabled: boolean } => {
    const note = lockNote(index, index + by, locked);
    return { label: note ? `${label}: ${note}` : label, disabled: off || note !== null };
  };
  const commands: PaletteCommand[] = [
    { group: 'Line', ...on('Edit', 0), moves: 'focus', run: actions.edit },
    {
      group: 'Line',
      ...on('Move up', -1, index === 0),
      keys: [alt, '↑'],
      moves: 'focus',
      run: actions.moveUp
    },
    {
      group: 'Line',
      ...on('Move down', 1, index >= length - 1),
      keys: [alt, '↓'],
      moves: 'focus',
      run: actions.moveDown
    },
    {
      group: 'Line',
      ...on('Insert new lines above', 0, insertAt === index),
      moves: 'says',
      run: actions.insertAbove
    },
    // The bytes beside the line are not drawn where they do not fit; this is always here.
    { group: 'Line', label: 'Inspect machine code', disabled: !hasCode, run: actions.inspect },
    { group: 'Delete', ...on('Delete', 0), moves: 'focus', run: actions.remove }
  ];
  return { label: `Line ${formatLabel(index)}`, commands };
}
