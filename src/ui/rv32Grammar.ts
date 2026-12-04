import { fitsSigned } from '@/core/rv32/bits';
import {
  MNEMONICS,
  formatInstruction,
  getSpec,
  isValid,
  type Instruction,
  type Mnemonic
} from '@/core/rv32/instructions';
import { formatOperand, type Operand } from '@/core/rv32/operands';
import {
  PSEUDO_MNEMONICS,
  expandPseudo,
  isValidPseudo,
  pseudoSpec,
  type PseudoKind,
  type PseudoMnemonic
} from '@/core/rv32/pseudo';
import { ABI_NAMES, registerRole } from '@/core/rv32/registers';
import { REGISTER_GROUPS } from './rv32View';
import {
  anyNumber,
  lineOptions,
  type BuilderOption,
  type DraftContext,
  type DraftToken,
  type GrammarMessages,
  type InstructionGrammar
} from './builderGrammar';

/** What choosing an option adds to a RISC-V instruction. */
export type Rv32Action =
  | { kind: 'mnemonic'; mnemonic: Mnemonic }
  | { kind: 'pseudo'; mnemonic: PseudoMnemonic }
  | { kind: 'operand'; operand: Operand }
  /** A typed offset, which opens `offset( )` until its base register is chosen. */
  | { kind: 'offset'; offset: number };

type Option = BuilderOption<Rv32Action>;

/** The words chosen so far. */
interface Words {
  mnemonic: Mnemonic | null;
  pseudo: PseudoMnemonic | null;
  operands: Operand[];
  pendingOffset: number | null;
}

function wordsOf(chosen: readonly Rv32Action[]): Words {
  const words: Words = { mnemonic: null, pseudo: null, operands: [], pendingOffset: null };
  for (const action of chosen) {
    if (action.kind === 'mnemonic') words.mnemonic = action.mnemonic;
    if (action.kind === 'pseudo') words.pseudo = action.mnemonic;
    if (action.kind === 'offset') words.pendingOffset = action.offset;
    if (action.kind === 'operand') {
      words.operands = [...words.operands, action.operand];
      words.pendingOffset = null;
    }
  }
  return words;
}

function formOf({ mnemonic, pseudo }: Words): readonly PseudoKind[] | null {
  if (mnemonic) return getSpec(mnemonic).form;
  return pseudo ? pseudoSpec(pseudo).form : null;
}

/** The kind of the next operand, or null when there is none. */
function nextKind(words: Words): PseudoKind | null {
  return formOf(words)?.[words.operands.length] ?? null;
}

/** The kinds of immediate, and the values each holds; what each says of itself is in the messages. */
type ImmediateKind = keyof GrammarMessages['rv32']['immediates'];

const IMMEDIATES: Partial<Record<PseudoKind, (value: number) => boolean>> = {
  imm12: (value) => fitsSigned(value, 12),
  shamt: (value) => value >= 0 && value <= 31,
  imm20: (value) => value >= 0 && value <= 0xfffff,
  imm32: (value) => Number.isInteger(value) && value >= -(2 ** 31) && value < 2 ** 32,
  // A memory operand's offset is a 12-bit immediate too.
  mem: (value) => fitsSigned(value, 12)
};

/** What the immediate of this kind can hold, in words. */
const immediateLabel = (kind: ImmediateKind, messages: GrammarMessages) =>
  messages.rv32.immediates[kind];

function mnemonicOptions({ rv32: m }: GrammarMessages): Option[] {
  const real: Option[] = MNEMONICS.map((mnemonic) => {
    const { category, format, description } = getSpec(mnemonic);
    return {
      key: mnemonic,
      label: mnemonic,
      group: m.categories[category],
      hint: description,
      note: m.format(format),
      action: { kind: 'mnemonic', mnemonic }
    };
  });
  const pseudo: Option[] = PSEUDO_MNEMONICS.map((mnemonic) => ({
    key: `pseudo-${mnemonic}`,
    label: mnemonic,
    group: m.pseudoGroup,
    hint: pseudoSpec(mnemonic).description,
    action: { kind: 'pseudo', mnemonic }
  }));
  return [...real, ...pseudo];
}

/** The registers in the order of their groups in the registers panel, so both read alike. */
const REGISTER_ORDER = REGISTER_GROUPS.flatMap((group) => group.rows.map((row) => row.index));

function registerOptions(
  label: (abi: string) => string,
  operand: (index: number) => Operand,
  { rv32: m }: GrammarMessages
): Option[] {
  return REGISTER_ORDER.map((index) => ({
    key: `x${index}`,
    label: label(ABI_NAMES[index]),
    group: m.roles[registerRole(index)],
    hint: index === 0 ? m.zero : `x${index}`,
    action: { kind: 'operand', operand: operand(index) }
  }));
}

/** `offset(base)`: a typed offset first, or straight to the base register with offset 0. */
function memoryOptions(
  pendingOffset: number | null,
  typed: number | null,
  messages: GrammarMessages
): Option[] {
  if (pendingOffset !== null) {
    return registerOptions(
      (abi) => `${pendingOffset}(${abi})`,
      (base) => ({ type: 'mem', base, offset: pendingOffset }),
      messages
    );
  }
  const options = registerOptions(
    (abi) => `0(${abi})`,
    (base) => ({ type: 'mem', base, offset: 0 }),
    messages
  );
  if (typed !== null && fitsSigned(typed, 12)) {
    options.unshift({
      key: 'offset',
      label: `${typed}( )`,
      group: messages.rv32.offsetGroup,
      hint: messages.rv32.offsetHint,
      matchesNumber: anyNumber,
      action: { kind: 'offset', offset: typed }
    });
  }
  return options;
}

function immediateOption(
  kind: PseudoKind,
  typed: number | null,
  messages: GrammarMessages
): Option[] {
  const fits = IMMEDIATES[kind];
  if (!fits || typed === null || !fits(typed)) return [];
  const value = { type: 'imm', value: typed } as const;
  return [
    {
      key: 'imm',
      label: formatOperand(value),
      group: messages.rv32.immediateGroup(immediateLabel(kind as ImmediateKind, messages)),
      hint: typed < 0 ? `= 0x${(typed >>> 0).toString(16).toUpperCase()}` : `= ${typed}`,
      matchesNumber: anyNumber,
      action: { kind: 'operand', operand: value }
    }
  ];
}

function options(chosen: readonly Rv32Action[], context: DraftContext): Option[] {
  const words = wordsOf(chosen);
  if (words.mnemonic === null && words.pseudo === null) return mnemonicOptions(context.messages);
  const kind = nextKind(words);
  if (kind === 'reg')
    return registerOptions(
      (abi) => abi,
      (index) => ({ type: 'reg', index }),
      context.messages
    );
  if (kind === 'mem') return memoryOptions(words.pendingOffset, context.typed, context.messages);
  if (kind === 'label') {
    const { messages } = context;
    const jumps = words.mnemonic === 'jal' || words.pseudo === 'j';
    return lineOptions(context.programLines, jumps ? messages.jumpTo : messages.branchTo, messages);
  }
  return kind ? immediateOption(kind, context.typed, context.messages) : [];
}

function tokens(chosen: readonly Rv32Action[]): DraftToken[] {
  const list: DraftToken[] = [];
  let offset: { at: number; value: number } | null = null;
  for (const [at, action] of chosen.entries()) {
    if (action.kind === 'mnemonic' || action.kind === 'pseudo') {
      list.push({ label: action.mnemonic, head: true, keep: at });
    }
    if (action.kind === 'offset') offset = { at, value: action.offset };
    if (action.kind === 'operand') {
      list.push({ label: formatOperand(action.operand), keep: offset?.at ?? at });
      offset = null;
    }
  }
  if (offset) list.push({ label: `${offset.value}( ? )`, pending: true, keep: offset.at });
  return list;
}

function build(chosen: readonly Rv32Action[]): Instruction[] | null {
  const { mnemonic, pseudo, operands, pendingOffset } = wordsOf(chosen);
  if (pendingOffset !== null) return null;
  if (mnemonic) {
    const instruction = { mnemonic, operands };
    return isValid(instruction) ? [instruction] : null;
  }
  if (pseudo) {
    const instruction = { mnemonic: pseudo, operands };
    return isValidPseudo(instruction) ? expandPseudo(instruction) : null;
  }
  return null;
}

function parse({ mnemonic, operands }: Instruction): Rv32Action[] {
  return [
    { kind: 'mnemonic', mnemonic },
    ...operands.map((operand) => ({ kind: 'operand', operand }) as const)
  ];
}

function overflows(chosen: readonly Rv32Action[], context: DraftContext): boolean {
  const words = wordsOf(chosen);
  const kind = nextKind(words);
  const fits = kind && words.pendingOffset === null ? IMMEDIATES[kind] : undefined;
  return fits !== undefined && context.typed !== null && !fits(context.typed);
}

/** How the builder builds RISC-V instructions, pseudo-instructions included. */
export const RV32_GRAMMAR: InstructionGrammar<Rv32Action, Instruction> = {
  options,
  tokens,
  build,
  parse,
  hasMore(chosen) {
    const words = wordsOf(chosen);
    const form = formOf(words);
    return form === null || words.pendingOffset !== null || words.operands.length < form.length;
  },
  overflows,
  hint(chosen, context, filter, complete) {
    const words = wordsOf(chosen);
    const { messages } = context;
    const m = messages.rv32;
    if (words.mnemonic === null && words.pseudo === null) return messages.filterInstructions;
    if (words.pendingOffset !== null) return m.pickBase;
    const kind = nextKind(words);
    if (overflows(chosen, context) && kind) {
      return m.tooBig(filter, immediateLabel(kind as ImmediateKind, messages));
    }
    if (kind === 'mem') return m.typeOffset;
    if (kind === 'label') return messages.pickLine;
    if (kind === 'reg') return m.pickRegister;
    if (kind) return m.typeNumber;
    return complete ? messages.runOrAdd : messages.filter;
  },
  describe(chosen, messages) {
    const { mnemonic, pseudo } = wordsOf(chosen);
    if (mnemonic) {
      const { description, format } = getSpec(mnemonic);
      return { label: mnemonic, text: description, note: messages.rv32.format(format) };
    }
    if (!pseudo) return null;
    const expanded = build(chosen);
    const text = expanded
      ? messages.rv32.becomes(...expanded.map(formatInstruction))
      : pseudoSpec(pseudo).description;
    return { label: pseudo, text };
  }
};
