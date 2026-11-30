import { effectScope, ref, watch, type Ref } from 'vue';
import { MOS6502 } from '@/core/mos6502/architecture';
import type { ExecutionRecord as Mos6502Record } from '@/core/mos6502/executionContext';
import type { Instruction as Mos6502Instruction } from '@/core/mos6502/instructions';
import type { CpuState as Mos6502State } from '@/core/mos6502/state';
import { RV32 } from '@/core/rv32/architecture';
import type { ExecutionRecord as Rv32Record } from '@/core/rv32/execute';
import type { Instruction as Rv32Instruction } from '@/core/rv32/instructions';
import type { CpuState as Rv32State } from '@/core/rv32/state';
import { X86 } from '@/core/x86/architecture';
import type { ExecutionRecord as X86Record } from '@/core/x86/execute';
import type { Instruction as X86Instruction } from '@/core/x86/instructions';
import type { CpuState as X86State } from '@/core/x86/state';
import type { CheckedProgram } from './checkedProgram';
import { newId } from './newId';
import { serializeProgram } from './programStorage';
import type { RecentProgram } from './recentPrograms';
import { useCpu, type CpuOf } from './useCpu';
import type { ProgramSource } from './useProgramLines';

export type X86Cpu = CpuOf<X86Instruction, X86State, X86Record>;
export type Rv32Cpu = CpuOf<Rv32Instruction, Rv32State, Rv32Record>;
export type Mos6502Cpu = CpuOf<Mos6502Instruction, Mos6502State, Mos6502Record>;

/** A CPU with its program, its state and its history, of one architecture. */
export type SessionCpu =
  | { architecture: 'x86'; cpu: X86Cpu }
  | { architecture: 'rv32'; cpu: Rv32Cpu }
  | { architecture: 'mos6502'; cpu: Mos6502Cpu };

/** One piece of work: a CPU, under a name. An open one is a tab. */
export type CpuSession = SessionCpu & {
  readonly id: string;
  /** Empty until the session becomes a tab. */
  readonly name: Ref<string>;
  /** Ends it: its run stops, and nothing follows it any more. */
  readonly dispose: () => void;
};

/** What a session starts with beside its program. */
export interface SessionStart {
  name?: string;
  source?: ProgramSource | null;
  challenge?: string | null;
  /** Told whenever what is kept of the session changes: its program, its challenge or its name. */
  onChange?: (session: CpuSession) => void;
  /** Told when something first ran, or the program first had a line. */
  onWork?: (session: CpuSession) => void;
}

/** What is kept of a session: its lines under its name, or null while it has none. */
export function recentEntryOf({ id, architecture, name, cpu }: CpuSession): RecentProgram | null {
  const lines = cpu.program.value;
  if (lines.length === 0) return null;
  return {
    id,
    architecture,
    name: name.value,
    program: serializeProgram(lines),
    challenge: cpu.challengeId.value
  };
}

function cpuOf(
  program: CheckedProgram,
  source: ProgramSource | null,
  challengeId: Ref<string | null>
): SessionCpu {
  if (program.id === 'x86') {
    const lines = { lines: program.program, source };
    return { architecture: 'x86', cpu: useCpu(X86, { program: lines, challengeId }) };
  }
  if (program.id === 'rv32') {
    const lines = { lines: program.program, source };
    return { architecture: 'rv32', cpu: useCpu(RV32, { program: lines, challengeId }) };
  }
  const lines = { lines: program.program, source };
  return { architecture: 'mos6502', cpu: useCpu(MOS6502, { program: lines, challengeId }) };
}

/** Makes a session, in an effect scope of its own: it lives until it is disposed of. */
export function useCpuSession(program: CheckedProgram, start: SessionStart = {}): CpuSession {
  const scope = effectScope(true);
  return scope.run(() => {
    const challengeId = ref(start.challenge ?? null);
    const name = ref(start.name ?? '');
    const session: CpuSession = {
      ...cpuOf(program, start.source ?? null, challengeId),
      id: newId(),
      name,
      dispose: () => scope.stop()
    };
    const { cpu } = session;
    const hasWork = () => cpu.program.value.length > 0 || cpu.history.value.length > 0;
    // At once, not after the flush: closing the tab or the page must not lose the last edit.
    watch(hasWork, (work) => work && start.onWork?.(session), { flush: 'sync' });
    watch([cpu.program, challengeId, name], () => start.onChange?.(session), { flush: 'sync' });
    return session;
  })!;
}
