/**
 * What the three grammars write themselves: the groups of choices, the hints under the box and
 * the notes beside an instruction's description. What the core says (a description, a pseudo's
 * description, a repeat prefix's sentence) and the 6502's addressing-mode names are not here.
 */
export const grammar = {
  endOfProgram: 'the end of the program, wherever it is when this runs',
  filterInstructions: 'Type to filter instructions',
  filter: 'Type to filter',
  runOrAdd: 'Enter: run now · Shift+Enter: add to the program',
  pickLine: 'Pick a line to jump to, or type its number',
  jumpTo: 'Jump to program line',
  branchTo: 'Branch to program line',
  lineNumber: 'Number of a program line',
  x86: {
    categories: {
      transfer: 'Data transfer',
      arithmetic: 'Arithmetic',
      logic: 'Logic',
      shift: 'Shift & rotate',
      string: 'String',
      io: 'Input & output',
      control: 'Jumps & calls',
      interrupt: 'Interrupts',
      flags: 'Flags & processor'
    },
    repeatPrefix: 'Repeat prefix',
    stringNext: 'Pick the string instruction next.',
    registerAddress: 'Address in a register',
    directAddress: 'Direct address',
    number: (size: number) => `A number (${size} bits)`,
    numberHint: (other: string, size: number) => `= ${other}, ${size}-bit immediate`,
    count: 'Count',
    byteRegisters: '8-bit registers',
    segmentRegisters: 'Segment registers',
    wordRegisters: '16-bit registers',
    memory: 'Memory',
    memoryValue: (size: number) => `${size}-bit value in memory`,
    pickToRepeat: 'Pick the string instruction to repeat',
    pickAddress: 'Pick a register or type an offset (e.g. 10h)',
    tooBig: (filter: string, size: number) => `${filter} does not fit in ${size} bits`,
    typeNumber: 'Type a number: 42 (decimal), 0x2A or 2Ah (hex), 101010b (binary)'
  },
  rv32: {
    categories: {
      arithmetic: 'Arithmetic',
      logic: 'Logic',
      shift: 'Shift',
      compare: 'Compare',
      multiply: 'Multiply & divide (M)',
      load: 'Load from memory',
      store: 'Store to memory',
      branch: 'Branch',
      jump: 'Jump & link',
      upper: 'Upper immediate'
    },
    /** What each kind of immediate can hold. */
    immediates: {
      imm12: '12-bit, -2048 to 2047',
      shamt: 'shift amount, 0 to 31',
      imm20: 'upper 20 bits, 0 to 0xFFFFF',
      imm32: 'any 32-bit value',
      mem: '12-bit offset, -2048 to 2047'
    },
    roles: {
      special: 'Special: zero, return address, stack, global and thread pointers',
      argument: 'Arguments and return values (a0–a7)',
      temporary: 'Temporaries (t0–t6)',
      saved: 'Saved across calls (s0–s11)'
    },
    /** The note after a real instruction's description. */
    format: (format: string) => `(${format}-type)`,
    pseudoGroup: 'Pseudo-instructions: the assembler turns each into real ones',
    zero: 'x0: always reads as 0; writes to it are thrown away',
    offsetGroup: 'Offset from a base register',
    offsetHint: 'Then pick the register the offset is added to',
    immediateGroup: (label: string) => `Immediate (${label})`,
    pickBase: 'Pick the base register the offset is added to',
    tooBig: (filter: string, label: string) => `${filter} does not fit: ${label}`,
    typeOffset: 'Type an offset (e.g. 8 or -4), or pick the base register',
    pickRegister: 'Pick a register, or type its name (a0, t1, sp…)',
    typeNumber: 'Type a number: 42 (decimal), -5, 0x2A or 101010b',
    /** What a pseudo-instruction turns into: the real lines, as they are written. */
    becomes: (...lines: string[]) => `becomes ${lines.join(', then ')}`
  },
  mos6502: {
    categories: {
      load: 'Load & store',
      transfer: 'Transfer between registers',
      stack: 'Stack',
      arithmetic: 'Arithmetic & compare',
      logic: 'Logic',
      shift: 'Shift & rotate',
      jump: 'Jump & subroutine',
      branch: 'Branch',
      flags: 'Flags',
      interrupt: 'Interrupt & other'
    },
    cycles: (count: number) => `${count} cycles`,
    /** The cycles on a button: `4+` where a page crossing adds one. */
    cyclesShort: (count: number, pageCross: boolean) => `${count}${pageCross ? '+' : ''} cycles`,
    pageCross: ', +1 across a page',
    /** What a typed number means in each mode; `address` is written as `$2A`. */
    meaning: {
      imm: (value: string) => `the value ${value} itself`,
      zp: (address: string) =>
        `the byte at ${address}, in the zero page: one byte shorter than absolute`,
      zpx: (address: string) => `the byte at ${address} + X, wrapping around in the zero page`,
      zpy: (address: string) => `the byte at ${address} + Y, wrapping around in the zero page`,
      abs: (address: string) => `the byte at ${address}`,
      abx: (address: string) => `the byte at ${address} + X`,
      aby: (address: string) => `the byte at ${address} + Y`,
      ind: (address: string) => `jump to the address stored at ${address}`,
      izx: (address: string) => `the byte at the address stored at ${address} + X in the zero page`,
      izy: (address: string) => `the byte at the address stored at ${address}, plus Y`
    },
    jumpToLine: '. To jump to a line, pick one of L0, L1, … instead',
    accumulatorHint: (cycles: string) => `${cycles} · A itself`,
    fitsNone: (filter: string, mnemonic: string) =>
      `${filter} fits none of ${mnemonic}'s addressing modes`,
    pickLineOrType: 'Pick a line, or type its number',
    orPickA: ', or pick a for A',
    typeNumber: 'Type a number ($2A, 42, 0x2A): every addressing mode it fits is offered',
    /** The notes after a mnemonic's description: its modes, or the mode chosen with its opcode. */
    modes: (...names: string[]): string | { note: string; tail: string } =>
      `Modes: ${names.join(', ')}`,
    chosen: (mode: string, opcode: string, cycles: string) => `${mode}, opcode ${opcode}, ${cycles}`
  }
};
