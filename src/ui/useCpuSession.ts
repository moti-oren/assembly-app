import type { ExecutionRecord as Mos6502Record } from '@/core/mos6502/executionContext';
import type { Instruction as Mos6502Instruction } from '@/core/mos6502/instructions';
import type { CpuState as Mos6502State } from '@/core/mos6502/state';
import type { ExecutionRecord as Rv32Record } from '@/core/rv32/execute';
import type { Instruction as Rv32Instruction } from '@/core/rv32/instructions';
import type { CpuState as Rv32State } from '@/core/rv32/state';
import type { ExecutionRecord as X86Record } from '@/core/x86/execute';
import type { Instruction as X86Instruction } from '@/core/x86/instructions';
import type { CpuState as X86State } from '@/core/x86/state';
import type { CpuOf } from './useCpu';

export type X86Cpu = CpuOf<X86Instruction, X86State, X86Record>;
export type Rv32Cpu = CpuOf<Rv32Instruction, Rv32State, Rv32Record>;
export type Mos6502Cpu = CpuOf<Mos6502Instruction, Mos6502State, Mos6502Record>;

/** A CPU with its program, its state and its history, of one architecture. */
export type CpuSession =
  | { architecture: 'x86'; cpu: X86Cpu }
  | { architecture: 'rv32'; cpu: Rv32Cpu }
  | { architecture: 'mos6502'; cpu: Mos6502Cpu };
