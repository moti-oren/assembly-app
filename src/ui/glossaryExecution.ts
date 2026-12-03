import type { GlossaryTerm } from './glossaryTypes';

/** The general terms about how a CPU runs a program: its phases, jumps, interrupts and devices. */
export const GLOSSARY_EXECUTION: readonly GlossaryTerm[] = [
  {
    id: 'fetch',
    term: 'fetch',
    area: 'general',
    marked: true,
    forms: ['fetched', 'fetches', 'fetching'],
    text: 'The first phase of an instruction: the CPU reads it from where the program counter points.'
  },
  {
    id: 'decode',
    term: 'decode',
    area: 'general',
    marked: true,
    forms: ['decoded', 'decodes', 'decoding'],
    text: 'The second phase of an instruction: the CPU works out which instruction it read and what that instruction needs.'
  },
  {
    id: 'execute',
    term: 'execute',
    area: 'general',
    marked: true,
    forms: ['executed', 'executes', 'executing'],
    text: 'The third phase of an instruction: the CPU does what the instruction says and keeps the result.'
  },
  {
    id: 'cycle',
    term: 'cycle',
    area: 'general',
    marked: true,
    forms: ['cycles'],
    text: "One tick of the CPU's clock. Every part of the CPU takes one step per cycle."
  },
  {
    id: 'clock',
    term: 'clock',
    area: 'general',
    marked: false,
    text: 'A signal that switches between 0 and 1 at a steady pace and tells every register when to take its new value.'
  },
  {
    id: 'jump',
    term: 'jump',
    area: 'general',
    marked: false,
    forms: ['jumps', 'jumped'],
    text: 'An instruction that makes the CPU go on from another line instead of the next one.'
  },
  {
    id: 'branch',
    term: 'branch',
    area: 'general',
    marked: true,
    forms: ['branches'],
    text: 'A jump that happens only if a condition holds. Otherwise the CPU goes on to the next line.'
  },
  {
    id: 'call',
    term: 'call',
    area: 'general',
    marked: false,
    forms: ['calls'],
    text: 'A jump that remembers where it came from, so the code it jumps to can return.'
  },
  {
    id: 'return-address',
    term: 'return address',
    area: 'general',
    marked: true,
    forms: ['return addresses'],
    text: 'Where a call came from: the address a subroutine jumps back to when it returns.'
  },
  {
    id: 'subroutine',
    term: 'subroutine',
    area: 'general',
    marked: true,
    forms: ['subroutines'],
    text: 'A piece of a program that other parts call, and that returns to them when it is done.'
  },
  {
    id: 'loop',
    term: 'loop',
    area: 'general',
    marked: false,
    forms: ['loops'],
    text: 'Lines of a program that run again and again, by jumping back until a condition ends them.'
  },
  {
    id: 'interrupt',
    term: 'interrupt',
    area: 'general',
    marked: true,
    forms: ['interrupts'],
    text: 'A way to break off the program and run a handler: the CPU saves where it was, jumps to the handler, and comes back afterwards.'
  },
  {
    id: 'vector-table',
    term: 'interrupt vector table',
    area: 'general',
    marked: true,
    forms: ['vector table'],
    text: 'A table in memory that says where the handler of each interrupt is.'
  },
  {
    id: 'handler',
    term: 'handler',
    area: 'general',
    marked: true,
    forms: ['handlers'],
    text: 'The code that runs when an interrupt happens.'
  },
  {
    id: 'load',
    term: 'load',
    area: 'general',
    marked: false,
    forms: ['loads', 'loaded'],
    text: 'Reading a value from memory into a register.'
  },
  {
    id: 'store',
    term: 'store',
    area: 'general',
    marked: false,
    forms: ['stores', 'stored'],
    text: 'Writing a value from a register into memory.'
  },
  {
    id: 'port',
    term: 'port',
    area: 'general',
    marked: true,
    forms: ['ports'],
    text: 'A numbered door between the CPU and a device. The CPU reads a byte from a port or writes one to it.'
  },
  {
    id: 'device',
    term: 'device',
    area: 'general',
    marked: false,
    forms: ['devices'],
    text: 'Something outside the CPU that it talks to: here, the LEDs, the switches, the two digits and the terminal.'
  },
  {
    id: 'io',
    term: 'I/O',
    area: 'general',
    marked: false,
    exact: true,
    text: 'Input and output: how the CPU reads from devices and writes to them.'
  },
  {
    id: 'bus',
    term: 'bus',
    area: 'general',
    marked: true,
    forms: ['buses'],
    text: 'A bundle of wires that carries a value between parts of a computer, such as an address to memory or the data back from it.'
  },
  {
    id: 'alu',
    term: 'ALU',
    area: 'general',
    marked: true,
    exact: true,
    text: 'The arithmetic logic unit: the part of the CPU that adds, subtracts, compares and does the logic operations.'
  }
];
