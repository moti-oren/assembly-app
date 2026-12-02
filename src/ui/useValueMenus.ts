import type { ComputedRef } from 'vue';
import type { CpuState } from '@/core/shared/state';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { MenuContent } from './contextMenu';
import type { RegisterReading } from './registerReading';
import type { StackView } from './stackView';
import { useClipboardCopy } from './useClipboardCopy';
import { useHexStyle } from './useHexStyle';
import { useTopic } from './useTopic';
import {
  byteMenu,
  lastWriter,
  registerMenu,
  stackMenu,
  wordAt,
  wroteByte,
  type ValueActions
} from './valueMenus';

/** What an architecture gives the menus of its values: its registers, its bytes and its word. */
export interface ValueReading {
  registers: RegisterReading;
  /** A byte of memory, by the address the memory panel marks it with; null where none is. */
  byteAt: (address: number) => number | null;
  /** How many bytes the CPU's word has. */
  wordBytes: number;
}

/** The CPU a page's values belong to: its state, its history, and going back in it. */
interface ValueCpu {
  state: CpuState;
  history: { readonly value: readonly ExecutionRecord[] };
  seek: (position: number) => void;
}

/**
 * The context menus of the values a CPU's page shows, found by what each is marked with: a
 * register or a byte (`data-loc`, which the flights between panels use too) and a value on the
 * stack (`data-stack-entry`). Anything else is left to what holds it.
 */
export function useValueMenus(
  cpu: ValueCpu,
  values: ValueReading,
  stack: ComputedRef<StackView>
): (target: Element) => MenuContent | null {
  const hex = useHexStyle();
  const { copy } = useClipboardCopy();
  const { showStorage } = useTopic();
  const actions: ValueActions = { copy: (text, what) => void copy(text, what), seek: cpu.seek };

  function ofRegister(name: string): MenuContent | null {
    const value = values.registers.read(cpu.state.registers, name);
    if (!value) return null;
    const wrote = (record: ExecutionRecord) => values.registers.wrote(record, name);
    const history = cpu.history.value;
    const last = history.at(-1);
    const register = {
      ...value,
      label: values.registers.label(name),
      writer: name === values.registers.pointer ? undefined : lastWriter(history, wrote),
      writtenLast: last !== undefined && wrote(last)
    };
    return registerMenu(register, hex.value, { ...actions, showStorage });
  }

  function ofByte(address: number): MenuContent {
    const byte = {
      address,
      value: values.byteAt(address),
      word: wordAt(values.byteAt, address, values.wordBytes),
      writer: lastWriter(cpu.history.value, wroteByte(address))
    };
    return byteMenu(byte, hex.value, actions);
  }

  function ofStackEntry(key: number): MenuContent | null {
    const entry = stack.value.entries.find((each) => each.key === key);
    if (!entry) return null;
    const writer = lastWriter(cpu.history.value, wroteByte(key));
    return stackMenu({ value: entry.value, label: entry.label, writer }, actions);
  }

  return (target) => {
    const entry = target.closest('[data-stack-entry]')?.getAttribute('data-stack-entry');
    if (entry) return ofStackEntry(Number(entry));
    // From the keyboard the target is what has the focus: a byte's cell, or a register's name,
    // which stands beside its value, in the cell before it or in the same row of the diagram.
    // Only a name itself, the tooltip that explains it: a focusable panel or line beside the
    // values names none of them.
    const stop = target.matches('[data-slot="tooltip-trigger"][tabindex="0"]') ? target : null;
    const marked =
      target.closest('[data-loc]') ??
      target.closest('td')?.querySelector('[data-loc]') ??
      target.closest('tr')?.querySelector('[data-loc^="reg:"]') ??
      stop?.parentElement?.querySelector('[data-loc^="reg:"]');
    const location = marked?.getAttribute('data-loc') ?? '';
    const [kind, name] = location.split(':');
    if (kind === 'reg') return ofRegister(name);
    if (kind === 'mem') return ofByte(Number(name));
    return null;
  };
}
