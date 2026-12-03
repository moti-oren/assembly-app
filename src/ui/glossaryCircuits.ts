import type { GlossaryTerm } from './glossaryTypes';

/** The terms of the logic, storage and control topics. */
export const GLOSSARY_CIRCUITS: readonly GlossaryTerm[] = [
  {
    id: 'gate',
    term: 'gate',
    area: 'logic',
    marked: true,
    forms: ['gates'],
    text: 'The smallest part of a circuit: it takes one or more bits and puts out one, by a fixed rule.'
  },
  {
    id: 'and',
    term: 'AND',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'A gate that puts out 1 only when all its inputs are 1.'
  },
  {
    id: 'or',
    term: 'OR',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'A gate that puts out 1 when at least one of its inputs is 1.'
  },
  {
    id: 'xor',
    term: 'XOR',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'A gate that puts out 1 when its two inputs differ.'
  },
  {
    id: 'not',
    term: 'NOT',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'A gate that puts out the opposite of its input.'
  },
  {
    id: 'nand',
    term: 'NAND',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'An AND followed by a NOT. Every other gate can be built from NAND gates alone.'
  },
  {
    id: 'nor',
    term: 'NOR',
    area: 'logic',
    marked: true,
    exact: true,
    text: 'An OR followed by a NOT.'
  },
  {
    id: 'circuit',
    term: 'circuit',
    area: 'logic',
    marked: false,
    forms: ['circuits'],
    text: 'Gates joined by wires. The bits at its inputs decide the bits at its outputs.'
  },
  {
    id: 'wire',
    term: 'wire',
    area: 'logic',
    marked: false,
    forms: ['wires'],
    text: "A connection that carries one bit from a gate's output to the inputs of other gates."
  },
  {
    id: 'truth-table',
    term: 'truth table',
    area: 'logic',
    marked: true,
    forms: ['truth tables'],
    text: "A table of every combination of a gate's inputs, with the output for each."
  },
  {
    id: 'adder',
    term: 'adder',
    area: 'logic',
    marked: true,
    forms: ['adders'],
    text: 'A circuit that adds two rows of bits. A full adder adds one bit of each, with the carry coming in.'
  },
  {
    id: 'ripple-carry',
    term: 'ripple-carry adder',
    area: 'logic',
    marked: true,
    forms: ['ripple-carry'],
    text: "An adder in which each bit's carry feeds the next bit, so the answer settles from the low bit upwards."
  },
  {
    id: 'shifter',
    term: 'shifter',
    area: 'logic',
    marked: true,
    text: 'A circuit that moves the bits of a value left or right.'
  },
  {
    id: 'barrel-shifter',
    term: 'barrel shifter',
    area: 'logic',
    marked: true,
    text: 'A shifter that moves a value any number of places in one go: a row of switches for 1 place, one for 2, one for 4, and so on.'
  },
  {
    id: 'mux',
    term: 'mux',
    area: 'logic',
    marked: true,
    forms: ['muxes', 'multiplexer'],
    text: 'A multiplexer: a switch that passes on one of its inputs, picked by a select line.'
  },
  {
    id: 'gate-delay',
    term: 'gate delay',
    area: 'logic',
    marked: true,
    forms: ['gate delays'],
    text: 'The short time a gate takes to react when its inputs change.'
  },
  {
    id: 'stuck-at',
    term: 'stuck-at fault',
    area: 'logic',
    marked: true,
    forms: ['stuck at 0', 'stuck at 1'],
    text: "A fault in which a gate's output stays at 0 or at 1, whatever its inputs say."
  },
  {
    id: 'flip-flop',
    term: 'flip-flop',
    area: 'storage',
    marked: true,
    forms: ['flip-flops'],
    text: 'A cell that holds one bit and takes a new one only at the edge of the clock.'
  },
  {
    id: 'latch',
    term: 'latch',
    area: 'storage',
    marked: true,
    forms: ['latches'],
    text: 'A cell that holds one bit, and lets a new one in for as long as its enable line is 1.'
  },
  {
    id: 'sr-latch',
    term: 'SR latch',
    area: 'storage',
    marked: true,
    exact: true,
    text: 'The simplest memory cell: two gates that feed each other. S sets the bit to 1 and R resets it to 0.'
  },
  {
    id: 'memory-cell',
    term: 'memory cell',
    area: 'storage',
    marked: true,
    forms: ['memory cells'],
    text: 'A circuit that holds one bit until it is told to take another.'
  },
  {
    id: 'write-line',
    term: 'write line',
    area: 'storage',
    marked: true,
    forms: ['write lines'],
    text: 'The line that says whether a register takes the value at its input on the next clock, or keeps what it has.'
  },
  {
    id: 'shift-register',
    term: 'shift register',
    area: 'storage',
    marked: true,
    text: 'Flip-flops in a row, each passing its bit to the next on every clock.'
  },
  {
    id: 'counter',
    term: 'counter',
    area: 'storage',
    marked: true,
    text: 'Flip-flops wired so that the number they hold goes up by one on every clock.'
  },
  {
    id: 'timing-diagram',
    term: 'timing diagram',
    area: 'storage',
    marked: true,
    text: 'A drawing of how wires change over time: one line per wire, high for 1 and low for 0.'
  },
  {
    id: 'control-unit',
    term: 'control unit',
    area: 'control',
    marked: true,
    text: "The part of the CPU that reads an instruction's bits and sets the lines that tell every other part what to do."
  },
  {
    id: 'control-line',
    term: 'control line',
    area: 'control',
    marked: true,
    forms: ['control lines'],
    text: 'One wire from the control unit that switches a part of the CPU on or off for this instruction, such as RegWrite.'
  },
  {
    id: 'decoder',
    term: 'decoder',
    area: 'control',
    marked: true,
    forms: ['decoders'],
    text: 'A circuit that recognises patterns in its input bits and turns on the lines that go with each.'
  },
  {
    id: 'datapath',
    term: 'datapath',
    area: 'control',
    marked: true,
    text: 'The parts of the CPU a value travels through: the registers, the ALU, memory, and the switches between them.'
  }
];
