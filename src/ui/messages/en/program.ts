/** The words of the program panel: its header, its notes, its lines, their buttons and what is said of changes. */
export const program = {
  title: 'Program',
  noLines: 'No lines yet',
  finished: 'Finished',
  next: (label: string) => `Next: ${label}`,
  clear: 'Clear the program',
  /** The note over the lines when the program was edited after it started running: a sentence with a button in its middle. */
  stale: {
    before:
      'Edited after it started running: a return address the CPU already holds may now point at another line.',
    button: 'Reset',
    after: 'to run it from the start.'
  },
  /** The sentence under an empty program; the bold name of the builder's button is the builder's own words. */
  empty: {
    build: 'Build an instruction and',
    press: 'press',
    tap: 'tap',
    toAdd: 'to add it as a line, or',
    example: 'start from an example'
  },
  lines: 'Program lines',
  insertHere: 'new lines go here ·',
  addAtEnd: 'add at the end instead',
  endOfProgram: 'end of program',
  row: {
    ranLast: 'Ran last',
    takeApartProblem: (bytes: string, problem: string) => `Take apart ${bytes}: ${problem}`,
    takeApart: (label: string, bytes: string) =>
      `Take apart the machine code of ${label}, ${bytes}`,
    codeTip: (place: string) => `Machine code at ${place}. Click to take it apart.`,
    givenTip: 'Given by the challenge: it stays as it is',
    locked: 'Locked'
  },
  /** Where a line's machine code sits, as the tooltip says it: the word and the number. */
  place: {
    offset: (number: string) => `offset ${number}`,
    address: (number: string) => `address ${number}`
  },
  /** What can be done to a line: the same six everywhere they are offered. */
  actions: {
    edit: 'Edit',
    moveUp: 'Move up',
    moveDown: 'Move down',
    insertAbove: 'Insert new lines above',
    inspect: 'Inspect machine code',
    delete: 'Delete'
  },
  line: {
    toolbar: (label: string) => `Line ${label}`,
    edit: (label: string) => `Edit ${label}`,
    editTip: 'Edit this line',
    more: (label: string) => `More for ${label}: move, insert, inspect, delete`,
    sheetDescription: 'Edit, move, insert above, inspect or delete this line.',
    remove: (label: string) => `Delete ${label}`,
    removeTip: 'Delete this line'
  },
  /** What a screen reader is told when the lines change or a move is refused. */
  news: {
    moved: (from: string, to: string) => `${from} moved to ${to}`,
    deleted: (line: string) => `${line} deleted`,
    atEnd: 'New lines go at the end of the program',
    above: (label: string) => `New lines go above ${label}`,
    stays: (label: string) => `${label} is given by the challenge: it stays where it is`,
    cannotEnter: (label: string) => `${label} cannot move in among the lines the challenge gives`
  }
};
