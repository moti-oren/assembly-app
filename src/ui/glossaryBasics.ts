import type { GlossaryTerm } from './glossaryTypes';

/** The general terms about a program and what it works on. */
export const GLOSSARY_BASICS: readonly GlossaryTerm[] = [
  {
    id: 'cpu',
    term: 'CPU',
    area: 'general',
    marked: false,
    exact: true,
    text: 'The central processing unit: the part of a computer that runs a program, one instruction after another.'
  },
  {
    id: 'instruction',
    term: 'instruction',
    area: 'general',
    marked: false,
    forms: ['instructions'],
    text: 'One step a CPU can do, such as adding two values or jumping to another line. A program is a list of them.'
  },
  {
    id: 'program',
    term: 'program',
    area: 'general',
    marked: false,
    forms: ['programs'],
    text: 'A list of instructions the CPU runs in order, unless a jump sends it elsewhere.'
  },
  {
    id: 'register',
    term: 'register',
    area: 'general',
    marked: false,
    forms: ['registers'],
    text: 'A small, fast cell inside the CPU that holds one value. Instructions work mostly on registers.'
  },
  {
    id: 'flag',
    term: 'flag',
    area: 'general',
    marked: false,
    forms: ['flags'],
    text: 'One bit the CPU sets after an operation to record something about the result, such as whether it was zero. Conditional jumps read the flags.'
  },
  {
    id: 'memory',
    term: 'memory',
    area: 'general',
    marked: false,
    text: 'A long row of bytes, each with its own address. It holds data, and on a real machine the program too.'
  },
  {
    id: 'address',
    term: 'address',
    area: 'general',
    marked: false,
    forms: ['addresses'],
    text: 'The number that says where a byte is in memory.'
  },
  {
    id: 'stack',
    term: 'stack',
    area: 'general',
    marked: false,
    text: 'A region of memory used last in, first out: a value is pushed on top and popped off again. Calls keep their return addresses there.'
  },
  {
    id: 'stack-pointer',
    term: 'stack pointer',
    area: 'general',
    marked: true,
    text: 'The register that holds the address of the top of the stack. It is SP on the 8086 and the 6502, and sp on RISC-V.'
  },
  {
    id: 'program-counter',
    term: 'program counter',
    area: 'general',
    marked: true,
    text: 'The register that holds where the next instruction is. It is PC on RISC-V and the 6502, and IP on the 8086.'
  },
  {
    id: 'assembly',
    term: 'assembly',
    area: 'general',
    marked: true,
    text: 'A program written for people to read: one line per instruction, with a mnemonic and its operands.'
  },
  {
    id: 'machine-code',
    term: 'machine code',
    area: 'general',
    marked: true,
    text: 'An instruction as the bytes the CPU actually reads. Assembly is the same instruction written for people.'
  },
  {
    id: 'encoding',
    term: 'encoding',
    area: 'general',
    marked: false,
    forms: ['encodings'],
    text: 'How an instruction is laid out as bits: which bits say what to do, and which say what to do it to.'
  },
  {
    id: 'field',
    term: 'field',
    area: 'general',
    marked: false,
    forms: ['fields'],
    text: 'A group of bits inside an encoded instruction that has one meaning, such as the opcode or a register number.'
  },
  {
    id: 'opcode',
    term: 'opcode',
    area: 'general',
    marked: true,
    forms: ['opcodes'],
    text: 'The field of an encoded instruction that says which operation it is.'
  },
  {
    id: 'operand',
    term: 'operand',
    area: 'general',
    marked: true,
    forms: ['operands'],
    text: 'What an instruction works on: a register, a value, or a place in memory.'
  },
  {
    id: 'immediate',
    term: 'immediate',
    area: 'general',
    marked: true,
    forms: ['immediates'],
    text: 'A value written inside the instruction itself, rather than read from a register or from memory.'
  },
  {
    id: 'mnemonic',
    term: 'mnemonic',
    area: 'general',
    marked: true,
    forms: ['mnemonics'],
    text: 'The short name of an instruction, such as MOV, addi or LDA.'
  },
  {
    id: 'label',
    term: 'label',
    area: 'general',
    marked: false,
    forms: ['labels'],
    text: 'A name for a line of the program, so a jump can say where it goes. Here the lines are named L0, L1 and so on.'
  }
];
