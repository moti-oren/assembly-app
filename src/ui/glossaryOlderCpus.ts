import type { GlossaryTerm } from './glossaryTypes';

/** The terms of the 8086 and of the 6502. */
export const GLOSSARY_OLDER_CPUS: readonly GlossaryTerm[] = [
  {
    id: 'segment',
    term: 'segment',
    area: 'x86',
    marked: true,
    forms: ['segments'],
    text: 'On the 8086, a 64 KB window into memory. A segment register says where the window starts, and an offset says how far into it.'
  },
  {
    id: 'offset',
    term: 'offset',
    area: 'x86',
    marked: true,
    forms: ['offsets'],
    text: 'How far into a segment an address is. On the 8086 an address is written segment:offset.'
  },
  {
    id: 'modrm',
    term: 'ModR/M',
    area: 'x86',
    marked: true,
    exact: true,
    text: 'A byte of an 8086 instruction that says which register and which memory operand it uses.'
  },
  {
    id: 'displacement',
    term: 'displacement',
    area: 'x86',
    marked: true,
    text: 'A number inside an 8086 instruction that is added in to form a memory address.'
  },
  {
    id: 'prefix',
    term: 'prefix',
    area: 'x86',
    marked: true,
    forms: ['prefixes'],
    text: 'A byte that comes before an 8086 instruction and changes it, such as REP, which repeats a string instruction.'
  },
  {
    id: 'auxiliary-carry',
    term: 'auxiliary carry',
    area: 'x86',
    marked: true,
    text: 'The carry out of the low four bits of a result. The decimal-adjust instructions use it.'
  },
  {
    id: 'parity',
    term: 'parity',
    area: 'x86',
    marked: true,
    text: 'Whether the low byte of a result has an even number of 1 bits.'
  },
  {
    id: 'string-instruction',
    term: 'string instruction',
    area: 'x86',
    marked: true,
    forms: ['string instructions'],
    text: 'An 8086 instruction that works on a run of bytes or words in memory, moving SI and DI along as it goes.'
  },
  {
    id: 'divide-error',
    term: 'divide error',
    area: 'x86',
    marked: true,
    text: "What the 8086 raises when a division's answer does not fit, or when it divides by zero: interrupt 0."
  },
  {
    id: 'microcode',
    term: 'microcode',
    area: 'x86',
    marked: true,
    text: 'A small program inside the CPU itself that spells out each instruction as simpler steps. The 8086 is built this way.'
  },
  {
    id: 'accumulator',
    term: 'accumulator',
    area: 'mos6502',
    marked: true,
    text: "The 6502's register A, where arithmetic happens: the CPU can only add to A and compare with A."
  },
  {
    id: 'index-register',
    term: 'index register',
    area: 'mos6502',
    marked: true,
    forms: ['index registers'],
    text: "The 6502's X and Y: registers whose value is added to an address to reach a place in a table."
  },
  {
    id: 'addressing-mode',
    term: 'addressing mode',
    area: 'mos6502',
    marked: true,
    forms: ['addressing modes'],
    text: 'The way an instruction says where its operand is. The 6502 has 13.'
  },
  {
    id: 'zero-page',
    term: 'zero page',
    area: 'mos6502',
    marked: true,
    text: "The first 256 bytes of the 6502's memory. An address there takes one byte instead of two, so instructions that use it are shorter and faster."
  },
  {
    id: 'page',
    term: 'page',
    area: 'mos6502',
    marked: false,
    text: "256 bytes of the 6502's memory that share the high byte of their address. The stack is page $01."
  },
  {
    id: 'decimal-mode',
    term: 'decimal mode',
    area: 'mos6502',
    marked: true,
    text: 'A 6502 setting in which ADC and SBC treat their bytes as packed decimal.'
  }
];
