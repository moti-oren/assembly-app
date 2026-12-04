import {
  MNEMONICS,
  getSpec,
  isBranch,
  isValid,
  modeOfInstruction,
  opcodeOf,
  type Instruction,
  type Mnemonic,
  type Opcode
} from '@/core/mos6502/instructions';
import { formatOperand, hex, MODE_NAMES, type Mode, type Operand } from '@/core/mos6502/operands';
import {
  anyNumber,
  lineOptions,
  noteFields,
  type BuilderOption,
  type DraftContext,
  type DraftToken,
  type GrammarMessages,
  type InstructionGrammar
} from './builderGrammar';

/** What choosing an option adds to a 6502 instruction: the mnemonic, then at most one operand. */
export type Mos6502Action =
  { kind: 'mnemonic'; mnemonic: Mnemonic } | { kind: 'operand'; operand: Operand };

type Option = BuilderOption<Mos6502Action>;

interface Words {
  mnemonic: Mnemonic | null;
  operand: Operand | null;
}

function wordsOf(chosen: readonly Mos6502Action[]): Words {
  const words: Words = { mnemonic: null, operand: null };
  for (const action of chosen) {
    if (action.kind === 'mnemonic') words.mnemonic = action.mnemonic;
    else words.operand = action.operand;
  }
  return words;
}

function modesOf(mnemonic: Mnemonic): Mode[] {
  return Object.keys(getSpec(mnemonic).modes) as Mode[];
}

function cycles({ cycles: count, pageCross }: Opcode, { mos6502: m }: GrammarMessages): string {
  return m.cycles(count) + (pageCross ? m.pageCross : '');
}

/** The cycles, short enough for a button: `4+ cycles` where a page crossing adds one. */
function cyclesAside(
  { cycles: count, pageCross }: Opcode,
  { mos6502: m }: GrammarMessages
): string {
  return m.cyclesShort(count, pageCross === true);
}

const byte = (value: number) => Number.isInteger(value) && value >= 0 && value <= 0xff;
const word = (value: number) => Number.isInteger(value) && value >= 0 && value <= 0xffff;

/** Each mode a typed number can be, in the order they are offered, with what it means. */
const NUMBER_MODES: {
  mode: keyof GrammarMessages['mos6502']['meaning'];
  fits: (value: number) => boolean;
  operand: (value: number) => Operand;
  /** The address or value as the meaning writes it: `$2A`, `$0010`. */
  written: (value: number) => string;
}[] = [
  {
    mode: 'imm',
    fits: (v) => Number.isInteger(v) && v >= -128 && v <= 0xff,
    operand: (v) => ({ type: 'imm', value: v }),
    written: (v) => `$${hex(v & 0xff, 2)}`
  },
  {
    mode: 'zp',
    fits: byte,
    operand: (v) => ({ type: 'zp', address: v, index: null }),
    written: (v) => `$${hex(v, 4)}`
  },
  {
    mode: 'zpx',
    fits: byte,
    operand: (v) => ({ type: 'zp', address: v, index: 'x' }),
    written: (v) => `$${hex(v, 2)}`
  },
  {
    mode: 'zpy',
    fits: byte,
    operand: (v) => ({ type: 'zp', address: v, index: 'y' }),
    written: (v) => `$${hex(v, 2)}`
  },
  {
    mode: 'abs',
    fits: word,
    operand: (v) => ({ type: 'abs', address: v, index: null }),
    written: (v) => `$${hex(v, 4)}`
  },
  {
    mode: 'abx',
    fits: word,
    operand: (v) => ({ type: 'abs', address: v, index: 'x' }),
    written: (v) => `$${hex(v, 4)}`
  },
  {
    mode: 'aby',
    fits: word,
    operand: (v) => ({ type: 'abs', address: v, index: 'y' }),
    written: (v) => `$${hex(v, 4)}`
  },
  {
    mode: 'ind',
    fits: word,
    operand: (v) => ({ type: 'ind', address: v }),
    written: (v) => `$${hex(v, 4)}`
  },
  {
    mode: 'izx',
    fits: byte,
    operand: (v) => ({ type: 'izx', address: v }),
    written: (v) => `$${hex(v, 2)}`
  },
  {
    mode: 'izy',
    fits: byte,
    operand: (v) => ({ type: 'izy', address: v }),
    written: (v) => `$${hex(v, 2)}`
  }
];

/** JMP and JSR take a program line, not a number: the line's address is worked out for them. */
const takesLine = (mnemonic: Mnemonic) =>
  isBranch(mnemonic) || mnemonic === 'jsr' || mnemonic === 'jmp';

function mnemonicOptions({ mos6502: m }: GrammarMessages): Option[] {
  return MNEMONICS.map((mnemonic) => {
    const { category, description } = getSpec(mnemonic);
    return {
      key: mnemonic,
      label: mnemonic,
      group: m.categories[category],
      hint: description,
      action: { kind: 'mnemonic', mnemonic }
    };
  });
}

function numberOptions(mnemonic: Mnemonic, typed: number, messages: GrammarMessages): Option[] {
  const m = messages.mos6502;
  const { modes } = getSpec(mnemonic);
  // JMP's absolute mode is its line: a number there could land between two lines.
  const offered = (mode: Mode) => modes[mode] && !(mode === 'abs' && takesLine(mnemonic));
  // A number is never JMP's target itself, only where it reads one: say so beside it.
  const through = mnemonic === 'jmp' ? m.jumpToLine : '';
  return NUMBER_MODES.filter(({ mode, fits }) => offered(mode) && fits(typed)).map(
    ({ mode, operand, written }) => {
      const chosen = operand(typed);
      return {
        key: mode,
        label: formatOperand(chosen),
        group: `${MODE_NAMES[mode][0].toUpperCase()}${MODE_NAMES[mode].slice(1)}`,
        // The cycles first: a long meaning is what gets cut on a narrow line, not the count.
        hint: `${cycles(modes[mode]!, messages)} · ${m.meaning[mode](written(typed))}${through}`,
        aside: cyclesAside(modes[mode]!, messages),
        matchesNumber: anyNumber,
        action: { kind: 'operand', operand: chosen }
      };
    }
  );
}

function options(chosen: readonly Mos6502Action[], context: DraftContext): Option[] {
  const { mnemonic, operand } = wordsOf(chosen);
  if (mnemonic === null) return mnemonicOptions(context.messages);
  if (operand) return [];
  const list: Option[] = [];
  if (takesLine(mnemonic)) {
    const { messages } = context;
    list.push(
      ...lineOptions(
        context.programLines,
        isBranch(mnemonic) ? messages.branchTo : messages.jumpTo,
        messages
      )
    );
  }
  const acc = getSpec(mnemonic).modes.acc;
  if (acc) {
    list.push({
      key: 'acc',
      label: 'a',
      group: 'Accumulator',
      hint: context.messages.mos6502.accumulatorHint(cycles(acc, context.messages)),
      aside: cyclesAside(acc, context.messages),
      action: { kind: 'operand', operand: { type: 'acc' } }
    });
  }
  const numeric = mnemonic === 'jmp' || !takesLine(mnemonic);
  if (numeric && context.typed !== null)
    list.push(...numberOptions(mnemonic, context.typed, context.messages));
  return list;
}

function tokens(chosen: readonly Mos6502Action[]): DraftToken[] {
  return chosen.map((action, keep) =>
    action.kind === 'mnemonic'
      ? { label: action.mnemonic, head: true, keep }
      : { label: formatOperand(action.operand), keep }
  );
}

function build(chosen: readonly Mos6502Action[]): Instruction[] | null {
  const { mnemonic, operand } = wordsOf(chosen);
  if (mnemonic === null) return null;
  const instruction: Instruction = { mnemonic, operands: operand ? [operand] : [] };
  return isValid(instruction) ? [instruction] : null;
}

function parse({ mnemonic, operands }: Instruction): Mos6502Action[] {
  return [
    { kind: 'mnemonic', mnemonic },
    ...operands.map((operand) => ({ kind: 'operand', operand }) as const)
  ];
}

/** Whether the mnemonic can take a number, and the typed one fits none of its modes. */
function overflows(chosen: readonly Mos6502Action[], context: DraftContext): boolean {
  const { mnemonic, operand } = wordsOf(chosen);
  if (mnemonic === null || operand || context.typed === null) return false;
  if (takesLine(mnemonic) && mnemonic !== 'jmp') return false;
  const modes = modesOf(mnemonic);
  const numeric = NUMBER_MODES.filter(({ mode }) => modes.includes(mode));
  return numeric.length > 0 && !numeric.some(({ fits }) => fits(context.typed!));
}

/** How the builder builds 6502 instructions: a mnemonic, then the addressing mode of its operand. */
export const MOS6502_GRAMMAR: InstructionGrammar<Mos6502Action, Instruction> = {
  options,
  tokens,
  build,
  parse,
  hasMore(chosen) {
    const { mnemonic, operand } = wordsOf(chosen);
    if (mnemonic === null) return true;
    return operand === null && !getSpec(mnemonic).modes.imp;
  },
  overflows,
  hint(chosen, context, filter, complete) {
    const { mnemonic } = wordsOf(chosen);
    const { messages } = context;
    const m = messages.mos6502;
    if (mnemonic === null) return messages.filterInstructions;
    if (overflows(chosen, context)) return m.fitsNone(filter, mnemonic);
    if (complete) return messages.runOrAdd;
    if (takesLine(mnemonic) && mnemonic !== 'jmp') return m.pickLineOrType;
    return m.typeNumber + (getSpec(mnemonic).modes.acc ? m.orPickA : '');
  },
  describe(chosen, messages) {
    const { mnemonic, operand } = wordsOf(chosen);
    if (mnemonic === null) return null;
    const { description } = getSpec(mnemonic);
    const instruction: Instruction = { mnemonic, operands: operand ? [operand] : [] };
    const opcode = opcodeOf(instruction);
    if (!operand || !opcode) {
      const names = modesOf(mnemonic).map((mode) => MODE_NAMES[mode]);
      return {
        label: mnemonic,
        text: `${description}.`,
        ...noteFields(messages.mos6502.modes(...names))
      };
    }
    const mode = MODE_NAMES[modeOfInstruction(instruction)];
    const code = `$${hex(opcode.opcode, 2)}`;
    return {
      label: mnemonic,
      text: `${description} ·`,
      note: messages.mos6502.chosen(mode, code, cycles(opcode, messages))
    };
  }
};
