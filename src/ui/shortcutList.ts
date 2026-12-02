import { transportKeys } from './transportKeys';

/** A keyboard shortcut as the settings list it: what it does, and one keycap per key. */
export interface Shortcut {
  label: string;
  keys: string[];
  /** Where it works, when that is not everywhere. */
  where?: string;
}

/** The app's keyboard shortcuts, with the modifier of an Apple keyboard or of any other. */
export function shortcutList(apple: boolean): Shortcut[] {
  const transport = transportKeys(apple);
  return [
    { label: 'Step one line', keys: transport.step },
    { label: 'Run or pause the program', keys: transport.run },
    { label: 'Undo the last step', keys: transport.undo },
    { label: 'Redo it', keys: transport.redo },
    { label: 'Redo it, the other way', keys: apple ? ['⌘', 'Y'] : ['Ctrl', 'Y'] },
    { label: 'Open the commands', keys: apple ? ['⌘', 'K'] : ['Ctrl', 'K'] },
    // A Mac has no such key: a right-click or Control-click opens the menu there.
    ...(apple ? [] : [{ label: 'Open the menu of what has the focus', keys: ['Shift', 'F10'] }]),
    { label: 'Next tab', keys: ['Alt', 'PgDn'] },
    { label: 'Previous tab', keys: ['Alt', 'PgUp'] },
    { label: 'Rename a tab', keys: ['F2'], where: 'On a tab' },
    { label: 'Close a tab', keys: ['Delete'], where: 'On a tab' },
    { label: 'Run the instruction', keys: ['Enter'], where: 'In the instruction builder' },
    {
      label: 'Add the instruction to the program',
      keys: ['Shift', 'Enter'],
      where: 'In the instruction builder'
    },
    { label: 'Check your guess', keys: ['Enter'], where: "In a question's answer box" },
    { label: 'Skip the question', keys: ['Esc'], where: 'In a question before a step' },
    { label: 'Move a panel', keys: ['Alt', '↑ ↓'], where: "On a sidebar panel's handle" },
    {
      label: 'Move a panel to the top or the bottom',
      keys: ['Alt', 'Home End'],
      where: "On a sidebar panel's handle"
    },
    { label: 'Resize a panel', keys: ['↑ ↓'], where: 'On the line under a sidebar panel' },
    {
      label: 'Go along a row or a list',
      keys: ['← ↑ ↓ →'],
      where: 'On bits, choices, program lines, memory and the stack'
    },
    {
      label: 'Go to its first or last',
      keys: ['Home End'],
      where: 'On bits, choices, program lines, memory and the stack'
    },
    { label: 'Move a line of the program', keys: ['Alt', '↑ ↓'], where: 'On a program line' }
  ];
}
