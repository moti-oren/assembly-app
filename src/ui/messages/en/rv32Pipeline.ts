const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? '' : word.endsWith('ch') ? 'es' : 's'}`;

const did = (taken: boolean) => (taken ? 'taken' : 'not taken');

/** The words of the RISC-V pipeline panel, in English. A `[[id|words]]` mark is a glossary term. */
export const rv32Pipeline = {
  title: 'Pipeline',
  about: 'About the pipeline',
  intro:
    'A pipelined CPU works on five instructions at once, each in a different stage. Step or run the program: every instruction shows up here, cycle by cycle, with the stalls and flushes the overlap costs.',
  branchIntro:
    'A branch decides in EX, two cycles after it was fetched. What is fetched behind it until then is a guess: a ✓ on its EX is a guess that was right, a ✗ one that flushed two instructions.',
  stages: {
    IF: 'fetch the instruction',
    ID: 'decode it and read its registers',
    EX: 'compute in the ALU; branches decide',
    MEM: 'load or store',
    WB: 'write the result to a register'
  },
  nothingYet: 'Nothing has run yet.',
  cycleHeading: 'Cycle',
  flushedRow: '(flushed)',
  waiting: '(waiting)',
  guessedRight: '(guessed right)',
  guessedWrong: '(guessed wrong)',
  newestRow: 'The last instruction run',
  legend: 'Forwarded: a result handed straight to the EX below it, before it is written back.',
  direct: 'direct',
  pastEnd: 'past the end',
  guessTip: {
    right: 'the branch was guessed right',
    wrong: 'the branch was guessed wrong'
  },
  forwarded: (register: string, row: string, stage: string) =>
    `${register} forwarded from ${row}, in ${stage}`,
  predictors: {
    'not-taken': {
      label: 'Not taken',
      info: 'Every branch is guessed not taken: the CPU keeps fetching the next lines.'
    },
    taken: {
      label: 'Taken',
      info: 'Every branch is guessed taken: the CPU fetches from its target.'
    },
    'one-bit': {
      label: '1 bit',
      info: 'A branch is guessed to do what it did the last time it ran.'
    },
    'two-bit': {
      label: '2 bits',
      info: 'A branch is guessed to do what it mostly did: once the guess is sure, one wrong guess does not change it.'
    }
  },
  options: {
    forwarding: 'Forwarding',
    forwardingHint: 'Hand a result straight to the next instruction, before it is written back',
    predictor: 'Predictor',
    predictorName: (label: string) => `Branch predictor: ${label}`
  },
  cycleView: {
    group: 'Cycle view',
    oneByOne: 'One by one',
    oneByOneHint: "Show one instruction's cycle",
    pipeline: 'Pipeline',
    pipelineHint: 'Show the pipeline'
  },
  notes: {
    wait: (row: string, cycles: number, register: string, why: string) =>
      `${row} waits ${plural(cycles, 'cycle')} in ID for ${register}: ${why}.`,
    waitLoad: (source: string) => `the load on ${source} has it only after MEM`,
    waitOff: (source: string) => `forwarding is off, so ${source} must write it back first`,
    jump: (row: string) =>
      `${row} changes PC in EX: the two instructions fetched behind it are flushed.`,
    wrongGuess: (row: string, guess: boolean, taken: boolean) =>
      `${row} was guessed ${did(guess)} and is ${did(taken)}: the two instructions fetched behind it are flushed.`,
    rightGuess: (row: string) =>
      `${row} was guessed taken, and is: its target was fetched behind it, and nothing is flushed.`
  },
  summary: {
    line: (cycles: string, parts: string, cpi: string, guessed: string, pending: string) =>
      `${cycles} = ${parts} · ${cpi} cycles per instruction${guessed}${pending}`,
    cycles: (count: number) => plural(count, 'cycle'),
    instructions: (count: number) => plural(count, 'instruction'),
    fill: '4 to fill the pipeline',
    stalled: (count: number) => `${count} stalled`,
    flushes: (count: number) => `${count} lost to flushes`,
    guessed: (right: number, branches: number) =>
      ` · ${right} of ${plural(branches, 'branch')} guessed right`,
    pending: ' · +2 more for the next instruction, if there were one'
  }
};
