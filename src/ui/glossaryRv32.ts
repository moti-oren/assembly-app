import type { GlossaryTerm } from './glossaryTypes';

/** The terms of RISC-V: the pipeline and its trouble spots, the register names and the fields. */
export const GLOSSARY_RV32: readonly GlossaryTerm[] = [
  {
    id: 'pipeline',
    term: 'pipeline',
    area: 'rv32',
    marked: true,
    forms: ['pipelined'],
    text: 'A CPU built as an assembly line: an instruction moves through five stages, and five instructions are in work at once, each in a different stage.'
  },
  {
    id: 'stage',
    term: 'stage',
    area: 'rv32',
    marked: false,
    forms: ['stages'],
    text: 'One step of a pipeline. An instruction spends one cycle in each.'
  },
  {
    id: 'if',
    term: 'IF',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Instruction fetch, the first pipeline stage: the instruction is read from memory.'
  },
  {
    id: 'id',
    term: 'ID',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Instruction decode, the second pipeline stage: the instruction is decoded and its registers are read.'
  },
  {
    id: 'ex',
    term: 'EX',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Execute, the third pipeline stage: the ALU computes, and a branch decides.'
  },
  {
    id: 'mem',
    term: 'MEM',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Memory, the fourth pipeline stage: a load reads memory and a store writes it.'
  },
  {
    id: 'wb',
    term: 'WB',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Write back, the fifth pipeline stage: the result is written to a register.'
  },
  {
    id: 'write-back',
    term: 'write back',
    area: 'rv32',
    marked: true,
    forms: ['written back'],
    text: "Writing an instruction's result into a register: the last thing a RISC-V instruction does."
  },
  {
    id: 'stall',
    term: 'stall',
    area: 'rv32',
    marked: true,
    forms: ['stalls', 'stalled'],
    text: 'A cycle in which an instruction waits where it is, because a value it needs is not ready yet.'
  },
  {
    id: 'flush',
    term: 'flush',
    area: 'rv32',
    marked: true,
    forms: ['flushes', 'flushed'],
    text: 'Throwing away instructions that entered the pipeline behind a jump or a wrong guess. The cycles spent on them are lost.'
  },
  {
    id: 'forwarding',
    term: 'forwarding',
    area: 'rv32',
    marked: true,
    forms: ['forwarded'],
    text: 'Handing a result straight to the instruction that needs it, before it has been written to a register. It saves stalls.'
  },
  {
    id: 'hazard',
    term: 'hazard',
    area: 'rv32',
    marked: true,
    forms: ['hazards'],
    text: 'A clash between instructions in a pipeline: one needs a value an earlier one has not produced yet, or a branch has not decided yet.'
  },
  {
    id: 'branch-predictor',
    term: 'branch predictor',
    area: 'rv32',
    marked: true,
    forms: ['predictor'],
    text: 'The part of a pipelined CPU that guesses whether a branch will be taken, so fetching can go on before the branch decides.'
  },
  {
    id: 'taken',
    term: 'taken',
    area: 'rv32',
    marked: true,
    text: 'A branch is taken when its condition holds and the CPU jumps. Otherwise it is not taken, and the next line runs.'
  },
  {
    id: 'register-file',
    term: 'register file',
    area: 'rv32',
    marked: true,
    text: "The CPU's registers as one block: an address picks which register is read or written."
  },
  {
    id: 'rd',
    term: 'rd',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'The destination register: the field that says which register an instruction writes.'
  },
  {
    id: 'rs1',
    term: 'rs1',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'The first source register: a field that says which register an instruction reads.'
  },
  {
    id: 'rs2',
    term: 'rs2',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'The second source register: a field that says which other register an instruction reads.'
  },
  {
    id: 'imm',
    term: 'imm',
    area: 'rv32',
    marked: true,
    exact: true,
    text: "The immediate field: a value held in the instruction's own bits."
  },
  {
    id: 'funct3',
    term: 'funct3',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Three bits that, with the opcode, say which operation an instruction is.'
  },
  {
    id: 'funct7',
    term: 'funct7',
    area: 'rv32',
    marked: true,
    exact: true,
    text: 'Seven bits that tell apart instructions sharing an opcode and a funct3, such as add and sub.'
  },
  {
    id: 'instruction-format',
    term: 'instruction format',
    area: 'rv32',
    marked: true,
    forms: ['instruction formats'],
    text: "The layout of a RISC-V instruction's 32 bits. There are six: R, I, S, B, U and J."
  },
  {
    id: 'abi-name',
    term: 'ABI name',
    area: 'rv32',
    marked: true,
    exact: true,
    forms: ['ABI names'],
    text: 'The name a RISC-V register goes by in programs, which says what it is used for: a0 for an argument, sp for the stack pointer.'
  },
  {
    id: 'pseudo-instruction',
    term: 'pseudo-instruction',
    area: 'rv32',
    marked: true,
    forms: ['pseudo-instructions'],
    text: 'A convenient spelling that is turned into one or more real instructions: li, mv and ret are not instructions of the CPU.'
  },
  {
    id: 'trap',
    term: 'trap',
    area: 'rv32',
    marked: true,
    forms: ['traps'],
    text: 'What happens when an instruction cannot be carried out, such as a load from an address that is not there: the CPU stops it instead of doing it.'
  }
];
