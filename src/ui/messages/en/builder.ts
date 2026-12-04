/** The words of the instruction builder itself: its title, its box, its choices and its buttons. */
export const builder = {
  title: 'Instruction',
  /** What the box says once the instruction is whole: what Enter will do with it. */
  ready: 'Ready to run',
  readyReplace: (label: string) => `Ready to replace ${label}`,
  editing: (label: string) => `Editing ${label}`,
  showChoices: 'Show the choices',
  /** The line under a whole instruction: a sentence with the line's label in its middle. */
  complete: {
    replace: {
      before: 'Complete. Replace line',
      after: ' with it, or cancel to leave the line as it was.'
    },
    run: { before: 'Complete. Run it now, or add it to the program at line', after: '.' }
  },
  /** One word of the box; `more` is whether words come after it. */
  remove: (label: string, more: boolean) =>
    `Remove ${label}${more ? ' and the words after it' : ''}`,
  removeTip: 'Remove this word and the ones after it',
  clear: 'Clear the instruction',
  options: {
    name: 'Choices for the next word',
    enterPicks: 'Enter picks this',
    /** The sentence around the typed text and the two keys, in the pieces they split it into. */
    nothing: {
      lead: 'Nothing matches “',
      press: '”. Press',
      toEdit: 'to edit it or',
      toStart: 'to start over.'
    }
  },
  actions: {
    cancel: 'Cancel',
    replace: (label: string) => `Replace ${label}`,
    /** Also the bold words of the empty program's sentence, which names this button. */
    add: (label: string) => `Add at ${label}`,
    run: 'Run now'
  },
  /** The labels of the key hints under the builder. */
  keys: {
    move: 'move',
    replace: 'replace',
    runNow: 'run now',
    add: 'add',
    pick: 'pick',
    cancel: 'cancel',
    clear: 'clear'
  }
};
