/** The words of the history panel: the instructions that ran, and where the CPU is among them. */
export const history = {
  title: 'History',
  about: 'About the history',
  intro: 'Every instruction you run appears here. Pick one to go back to the moment after it ran.',
  empty: 'Nothing executed yet',
  executed: (count: number) => `${count} executed`,
  position: (at: number, total: number) => `At ${at} of ${total}`,
  hidden: (count: number) => `${count} earlier instructions are not shown.`,
  undone: 'Undone: Redo runs these again',
  directTip: 'Run from the builder, not from the program',
  direct: 'direct'
};
