/** The words of the start page, the CPU choice and the list of recent programs. */
export const startPage = {
  example: 'Open an example',
  write: 'Write an instruction',
  showCpu: 'Show the CPU',
  commands: 'All commands',
  cpuChoice: {
    label: (cpu: string) => `CPU: ${cpu}. Change the CPU`,
    row: (cpu: string) => `CPU: ${cpu}`,
    newTabs: 'New tabs open with it',
    group: 'CPU: new tabs open with it'
  },
  recent: {
    name: 'Recent programs',
    heading: 'Recent',
    clear: 'Clear the recent programs',
    summary: (cpu: string, lines: string) => `${cpu} · ${lines}`,
    remove: (name: string, cpu: string, lines: string) =>
      `Remove ${name}, ${cpu}, ${lines}, from the recent programs`,
    removeTip: 'Remove from the list'
  },
  lines: (count: number) => (count === 1 ? '1 line' : `${count} lines`)
};
