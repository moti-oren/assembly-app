import type { MenuContent } from './contextMenu';

/**
 * The context menu of a row of the history: going to the moment after its instruction ran, as
 * picking the row does, followed by the history panel's own commands.
 */
export function historyRowMenu(number: number, at: number, seek: () => void): MenuContent {
  return {
    label: `Instruction ${number}`,
    commands: [
      {
        group: 'Row',
        label: number === at ? 'This is the moment on show' : 'Go to the moment after it ran',
        disabled: number === at,
        run: seek
      }
    ],
    then: 'history'
  };
}
