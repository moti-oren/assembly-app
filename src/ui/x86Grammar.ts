import { hasMoreOperands, operandChoices, type OperandChoices } from '@/core/x86/builder';
import {
  MNEMONICS,
  REPEAT_PREFIXES,
  getSpec,
  isComplete,
  prefixAllows,
  type Category,
  type Instruction,
  type Mnemonic,
  type RepeatPrefix
} from '@/core/x86/instructions';
import { fitsIn, hexSuffixed, type Size } from '@/core/shared/numbers';
import {
  MEMORY_BASES,
  formatOperandOf,
  memorySegment,
  type MemoryBase,
  type Operand
} from '@/core/x86/operands';
import { isByteRegister, isSegmentRegister } from '@/core/x86/registers';
import {
  anyNumber,
  lineOptions,
  type BuilderOption,
  type DraftContext,
  type DraftToken,
  type GrammarMessages,
  type InstructionGrammar
} from './builderGrammar';

/** The instruction builder's state: what has been chosen so far, and what is being typed. */
export interface BuilderDraft {
  /** A repeat prefix chosen before the mnemonic; it narrows the mnemonics to the ones it fits. */
  prefix: RepeatPrefix | null;
  mnemonic: Mnemonic | null;
  operands: readonly Operand[];
  /** Set after choosing "byte [ ]" / "word [ ]", until the address inside the brackets is chosen. */
  pendingMemory: Size | null;
  /** The text in the filter as a number, or null when it is not one. */
  typed: number | null;
  /** The program, formatted, so jumps can offer its lines as targets. */
  programLines: readonly string[];
  /** What the grammar writes, in the language on show. */
  messages: GrammarMessages;
}

/** What choosing an option adds to the draft. */
export type OptionAction =
  | { kind: 'prefix'; prefix: RepeatPrefix }
  | { kind: 'mnemonic'; mnemonic: Mnemonic }
  | { kind: 'operand'; operand: Operand }
  /** Opens the brackets of a memory operand of this size. */
  | { kind: 'memory'; size: Size };

type X86Option = BuilderOption<OptionAction>;

function prefixOptions({ x86: m }: GrammarMessages): X86Option[] {
  return (Object.keys(REPEAT_PREFIXES) as RepeatPrefix[]).map((prefix) => ({
    key: `prefix-${prefix}`,
    label: prefix,
    group: m.repeatPrefix,
    hint: `${REPEAT_PREFIXES[prefix]}.`,
    note: m.stringNext,
    action: { kind: 'prefix', prefix }
  }));
}

function mnemonicOptions(chosen: RepeatPrefix | null, messages: GrammarMessages): X86Option[] {
  const options: X86Option[] = [];
  let prefixesOffered = chosen !== null;
  let previous: Category | null = null;
  for (const mnemonic of MNEMONICS) {
    const { category, description } = getSpec(mnemonic);
    // The prefixes sit right after the string instructions they repeat.
    if (!prefixesOffered && previous === 'string' && category !== 'string') {
      options.push(...prefixOptions(messages));
      prefixesOffered = true;
    }
    previous = category;
    if (chosen && !prefixAllows(chosen, mnemonic)) continue;
    options.push({
      key: mnemonic,
      label: mnemonic,
      group: messages.x86.categories[category],
      hint: description,
      action: { kind: 'mnemonic', mnemonic }
    });
  }
  return options;
}

function memoryAddressOptions(
  size: Size,
  typed: number | null,
  { x86: m }: GrammarMessages
): X86Option[] {
  const operand = (base: MemoryBase | null, displacement: number): Operand => ({
    type: 'mem',
    size,
    base,
    displacement
  });
  const options: X86Option[] = MEMORY_BASES.map((base) => ({
    key: `base-${base}`,
    label: `[${base}]`,
    group: m.registerAddress,
    hint: `${memorySegment({ type: 'mem', size, base, displacement: 0 }).toUpperCase()}:${base.toUpperCase()}`,
    action: { kind: 'operand', operand: operand(base, 0) }
  }));

  if (typed !== null && typed >= 0 && typed <= 0xffff) {
    options.unshift({
      key: 'direct',
      label: `[${hexSuffixed(typed, 16)}]`,
      group: m.directAddress,
      hint: 'DS:offset',
      matchesNumber: anyNumber,
      action: { kind: 'operand', operand: operand(null, typed) }
    });
  }
  return options;
}

/** The number in the base its label does not use: the label of 65 is `65`, its hint 0041h. */
function otherBase(label: string, value: number, size: Size): string {
  return /h$/i.test(label) ? String(value) : hexSuffixed(value, size);
}

/** A typed number that fits the immediate, written as the instruction will write it. */
function numberOptions(
  mnemonic: Mnemonic,
  choices: OperandChoices,
  typed: number | null,
  { x86: m }: GrammarMessages
): X86Option[] {
  const options: X86Option[] = [];
  if (choices.immediate !== null && typed !== null && fitsIn(typed, choices.immediate)) {
    const size = choices.immediate;
    const label = formatOperandOf(mnemonic, { type: 'imm', value: typed });
    options.push({
      key: 'imm',
      label,
      group: m.number(size),
      hint: m.numberHint(otherBase(label, typed, size), size),
      matchesNumber: anyNumber,
      action: { kind: 'operand', operand: { type: 'imm', value: typed } }
    });
  }
  if (choices.one) {
    options.push({
      key: 'one',
      label: '1',
      group: m.count,
      matchesNumber: (value) => value === 1,
      action: { kind: 'operand', operand: { type: 'imm', value: 1 } }
    });
  }
  return options;
}

function registerOptions(
  registers: OperandChoices['registers'],
  { x86: m }: GrammarMessages
): X86Option[] {
  return registers.map((name) => ({
    key: name,
    label: name,
    group: isByteRegister(name)
      ? m.byteRegisters
      : isSegmentRegister(name)
        ? m.segmentRegisters
        : m.wordRegisters,
    action: { kind: 'operand', operand: { type: 'reg', name } }
  }));
}

function memoryOptions(sizes: OperandChoices['memory'], { x86: m }: GrammarMessages): X86Option[] {
  return sizes.map((size) => ({
    key: `mem${size}`,
    label: size === 8 ? 'byte [ ]' : 'word [ ]',
    group: m.memory,
    hint: m.memoryValue(size),
    action: { kind: 'memory', size }
  }));
}

function operandOptions(mnemonic: Mnemonic, draft: BuilderDraft): X86Option[] {
  const choices = operandChoices(mnemonic, draft.operands);
  const { messages } = draft;
  const group = getSpec(mnemonic).category === 'control' ? messages.jumpTo : messages.lineNumber;
  const lines = choices.label ? lineOptions(draft.programLines, group, messages) : [];
  // A jump's operand is a line; MOV's can be one too, but a register is what it usually wants,
  // so there the lines come last and Enter does not pick L0.
  const linesFirst = choices.registers.length === 0;
  return [
    ...numberOptions(mnemonic, choices, draft.typed, messages),
    ...(linesFirst ? lines : []),
    ...registerOptions(choices.registers, messages),
    ...memoryOptions(choices.memory, messages),
    ...(linesFirst ? [] : lines)
  ];
}

/** The immediate size the typed number is too big for, or null when it fits or none is asked. */
export function overflowingSize(draft: BuilderDraft): Size | null {
  const { mnemonic, operands, pendingMemory, typed } = draft;
  if (mnemonic === null || pendingMemory !== null) return null;
  const size = operandChoices(mnemonic, operands).immediate;
  return size !== null && typed !== null && !fitsIn(typed, size) ? size : null;
}

/**
 * What the input says can be typed next. `filter` is the text as typed, quoted back when the
 * number does not fit; `complete` is whether the instruction can already run.
 */
export function typingHint(draft: BuilderDraft, filter: string, complete: boolean): string {
  const { prefix, mnemonic, operands, pendingMemory, messages } = draft;
  const m = messages.x86;
  if (mnemonic === null) return prefix ? m.pickToRepeat : messages.filterInstructions;
  if (pendingMemory !== null) return m.pickAddress;
  const tooBig = overflowingSize(draft);
  if (tooBig !== null) return m.tooBig(filter, tooBig);
  const choices = operandChoices(mnemonic, operands);
  if (choices.immediate !== null) return m.typeNumber;
  if (choices.label) return messages.pickLine;
  if (complete) return messages.runOrAdd;
  return messages.filter;
}

/** Every choice the builder offers for the next word of the instruction. */
export function builderOptions(draft: BuilderDraft): X86Option[] {
  if (draft.mnemonic === null) return mnemonicOptions(draft.prefix, draft.messages);
  if (draft.pendingMemory !== null) {
    return memoryAddressOptions(draft.pendingMemory, draft.typed, draft.messages);
  }
  return operandOptions(draft.mnemonic, draft);
}

/** The words chosen so far, as the 8086's options and hints are worked out from them. */
type Words = Omit<BuilderDraft, 'typed' | 'programLines' | 'messages'>;

function wordsOf(chosen: readonly OptionAction[]): Words {
  const words: Words = { prefix: null, mnemonic: null, operands: [], pendingMemory: null };
  for (const action of chosen) {
    if (action.kind === 'prefix') words.prefix = action.prefix;
    if (action.kind === 'mnemonic') words.mnemonic = action.mnemonic;
    if (action.kind === 'memory') words.pendingMemory = action.size;
    if (action.kind === 'operand') {
      words.operands = [...words.operands, action.operand];
      words.pendingMemory = null;
    }
  }
  return words;
}

/** The words and what the builder knows besides them. */
const draftOf = (chosen: readonly OptionAction[], context: DraftContext): BuilderDraft => ({
  ...wordsOf(chosen),
  ...context
});

/** A memory operand is two choices, its size and then its address, but one word on screen. */
function tokensOf(chosen: readonly OptionAction[]): DraftToken[] {
  const tokens: DraftToken[] = [];
  let memory: { at: number; size: Size } | null = null;
  let mnemonic = '';
  for (const [at, action] of chosen.entries()) {
    if (action.kind === 'prefix') tokens.push({ label: action.prefix, head: true, keep: at });
    if (action.kind === 'mnemonic') {
      mnemonic = action.mnemonic;
      tokens.push({ label: action.mnemonic, head: true, keep: at });
    }
    if (action.kind === 'memory') memory = { at, size: action.size };
    if (action.kind === 'operand') {
      tokens.push({ label: formatOperandOf(mnemonic, action.operand), keep: memory?.at ?? at });
      memory = null;
    }
  }
  if (memory) {
    const size = memory.size === 8 ? 'byte' : 'word';
    tokens.push({ label: `${size} [ ? ]`, pending: true, keep: memory.at });
  }
  return tokens;
}

function build(chosen: readonly OptionAction[]): Instruction[] | null {
  const { prefix, mnemonic, operands, pendingMemory } = wordsOf(chosen);
  if (mnemonic === null || pendingMemory !== null || !isComplete(mnemonic, operands)) return null;
  const instruction: Instruction = { mnemonic, operands: [...operands] };
  if (prefix) instruction.prefix = prefix;
  return [instruction];
}

function parse({ prefix, mnemonic, operands }: Instruction): OptionAction[] {
  return [
    ...(prefix ? [{ kind: 'prefix', prefix } as const] : []),
    { kind: 'mnemonic', mnemonic },
    ...operands.map((operand) => ({ kind: 'operand', operand }) as const)
  ];
}

/** How the builder builds 8086 instructions. */
export const X86_GRAMMAR: InstructionGrammar<OptionAction, Instruction> = {
  options: (chosen, context) => builderOptions(draftOf(chosen, context)),
  tokens: tokensOf,
  build,
  parse,
  hasMore(chosen) {
    const { mnemonic, operands, pendingMemory } = wordsOf(chosen);
    return mnemonic === null || pendingMemory !== null || hasMoreOperands(mnemonic, operands);
  },
  overflows: (chosen, context) => overflowingSize(draftOf(chosen, context)) !== null,
  hint: (chosen, context, filter, complete) =>
    typingHint(draftOf(chosen, context), filter, complete),
  describe(chosen) {
    const { mnemonic } = wordsOf(chosen);
    return mnemonic ? { label: mnemonic, text: getSpec(mnemonic).description } : null;
  }
};
