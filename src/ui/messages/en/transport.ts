import { SPEED_LABELS } from '../../runSpeeds';

/** The words of the bar under the page: running the program, its history, and the panels on show. */
export const transport = {
  toolbar: 'Program and history controls',
  run: {
    group: 'Run',
    run: 'Run',
    pause: 'Pause',
    again: 'Run again'
  },
  step: 'Step',
  phase: {
    hint: 'Step one phase of the next line: fetch, decode, then execute',
    names: { fetch: 'Fetch', decode: 'Decode', execute: 'Execute' },
    /** What a screen reader says: it starts with the button's text, so speech input finds it. */
    spoken: (name: string, place: string) => `${name} ${place}: step one phase`
  },
  blocked: {
    empty: 'Add a line to the program first',
    ended: 'The program has ended. Run it again, or undo to step back.'
  },
  reset: {
    name: 'Reset the CPU',
    word: 'Reset',
    tip: 'Clears registers, flags, memory and the history. The program is kept.'
  },
  speed: {
    name: (speed: string) => `Run speed: ${speed}`,
    labels: SPEED_LABELS
  },
  history: {
    group: 'History',
    undo: 'Undo the last instruction',
    redo: 'Redo the undone instruction',
    nothingToUndo: 'Nothing has run yet: there is nothing to undo',
    nothingToRedo: 'Nothing has been undone: there is nothing to run again',
    nothingToMove: 'Nothing has run yet: there is nothing to move through',
    timeline: 'Move through the executed instructions',
    position: (executed: number, total: number) => `${executed} of ${total} instructions run`
  },
  panels: {
    group: 'Panels and guessing',
    history: 'History',
    io: 'I/O',
    machineCode: 'Machine code',
    stack: 'Stack',
    guess: 'Guess'
  },
  more: {
    label: 'More controls',
    description: 'The history, the run speed, a reset and the panels on show.'
  },
  unavailable: (label: string) => `${label}, unavailable`
};
