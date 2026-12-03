/** The words of the glossary dialog, in English. */
export const glossary = {
  title: 'Glossary',
  description: 'The terms of the app and what they mean. Search by a name or by what it says.',
  search: 'Search the terms',
  list: 'Terms',
  close: 'Close',
  noMatch: (query: string) => `No term matches “${query}”.`,
  terms: (n: number) => (n === 1 ? '1 term' : `${n} terms`),
  alsoCalled: 'Also called',
  inHebrew: 'In Hebrew',
  areas: {
    general: 'General',
    numbers: 'Numbers and bits',
    x86: '8086',
    rv32: 'RISC-V',
    mos6502: '6502',
    logic: 'Logic',
    storage: 'Storage',
    control: 'Control'
  }
};
