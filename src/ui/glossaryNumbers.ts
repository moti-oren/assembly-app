import type { GlossaryTerm } from './glossaryTypes';

/** The terms of bits, bytes and the numbers they hold. */
export const GLOSSARY_NUMBERS: readonly GlossaryTerm[] = [
  {
    id: 'bit',
    term: 'bit',
    area: 'numbers',
    marked: false,
    forms: ['bits'],
    text: 'A single 0 or 1.'
  },
  {
    id: 'byte',
    term: 'byte',
    area: 'numbers',
    marked: false,
    forms: ['bytes'],
    text: 'Eight bits. It can hold 256 different values.'
  },
  {
    id: 'word',
    term: 'word',
    area: 'numbers',
    marked: false,
    forms: ['words'],
    text: "A value of the CPU's natural size: 16 bits on the 8086, 32 bits on RISC-V."
  },
  {
    id: 'half-word',
    term: 'half-word',
    area: 'numbers',
    marked: true,
    forms: ['half-words'],
    text: 'Half a word. On RISC-V, 16 bits.'
  },
  {
    id: 'nibble',
    term: 'nibble',
    area: 'numbers',
    marked: true,
    forms: ['nibbles'],
    text: 'Four bits: half a byte, and exactly one hex digit.'
  },
  {
    id: 'hex',
    term: 'hex',
    area: 'numbers',
    marked: true,
    forms: ['hexadecimal'],
    text: 'Hexadecimal, base 16: the digits 0 to 9 and then A to F. Two hex digits write one byte.'
  },
  {
    id: 'binary',
    term: 'binary',
    area: 'numbers',
    marked: false,
    text: 'Base 2: numbers written with the digits 0 and 1 only, as the CPU holds them.'
  },
  {
    id: 'unsigned',
    term: 'unsigned',
    area: 'numbers',
    marked: true,
    text: 'Reading a row of bits as a number that is never negative: 8 bits count from 0 to 255.'
  },
  {
    id: 'signed',
    term: 'signed',
    area: 'numbers',
    marked: true,
    text: "Reading a row of bits as a number that may be negative, in two's complement: 8 bits count from -128 to 127."
  },
  {
    id: 'twos-complement',
    term: "two's complement",
    area: 'numbers',
    marked: true,
    text: 'How negative numbers are held in bits: the top bit counts as negative. To negate a number, flip every bit and add 1.'
  },
  {
    id: 'carry',
    term: 'carry',
    area: 'numbers',
    marked: true,
    forms: ['carries'],
    text: 'The 1 that does not fit when an addition runs out of bits. As a flag, it says the unsigned answer did not fit.'
  },
  {
    id: 'borrow',
    term: 'borrow',
    area: 'numbers',
    marked: true,
    forms: ['borrows'],
    text: 'What a subtraction takes from the next place when it takes a larger digit from a smaller one. Out of the top bit, it says the unsigned answer went below zero.'
  },
  {
    id: 'overflow',
    term: 'overflow',
    area: 'numbers',
    marked: true,
    forms: ['overflows', 'overflowed'],
    text: 'The signed answer did not fit in the bits there are, so the bits read as a number with the wrong sign.'
  },
  {
    id: 'sign-extension',
    term: 'sign extension',
    area: 'numbers',
    marked: true,
    forms: ['sign-extend', 'sign-extends', 'sign-extended'],
    text: 'Making a value wider by copying its top bit into the new bits, so a negative number stays the same number.'
  },
  {
    id: 'shift',
    term: 'shift',
    area: 'numbers',
    marked: true,
    forms: ['shifts', 'shifted'],
    text: 'Moving every bit of a value left or right by some places. One place left doubles an unsigned number; one place right halves it.'
  },
  {
    id: 'rotate',
    term: 'rotate',
    area: 'numbers',
    marked: true,
    forms: ['rotates', 'rotated'],
    text: 'A shift in which the bit that falls off one end comes back in at the other.'
  },
  {
    id: 'packed-decimal',
    term: 'packed decimal',
    area: 'numbers',
    marked: true,
    text: 'A decimal number held one digit per four bits, so the byte 0x42 means forty-two. Also called BCD.'
  },
  {
    id: 'bcd',
    term: 'BCD',
    area: 'numbers',
    marked: true,
    exact: true,
    text: 'Binary-coded decimal: each decimal digit is held in four bits of its own.'
  },
  {
    id: 'little-endian',
    term: 'little-endian',
    area: 'numbers',
    marked: true,
    text: "The order of a value's bytes in memory when its lowest byte comes first. All three CPUs here are little-endian."
  },
  {
    id: 'top-bit',
    term: 'top bit',
    area: 'numbers',
    marked: false,
    text: 'The leftmost bit of a value, the one worth the most. In a signed number it says whether the number is negative.'
  }
];
