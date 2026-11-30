import { MOS6502 } from '@/core/mos6502/architecture';
import type { Instruction as Mos6502Instruction } from '@/core/mos6502/instructions';
import { RV32 } from '@/core/rv32/architecture';
import type { Instruction as Rv32Instruction } from '@/core/rv32/instructions';
import { X86 } from '@/core/x86/architecture';
import type { Instruction as X86Instruction } from '@/core/x86/instructions';
import type { ArchitectureId } from './architectures';
import { parseProgram } from './programStorage';

/** A program its own CPU accepts, with the CPU it was written for. */
export type CheckedProgram =
  | { id: 'x86'; program: X86Instruction[] }
  | { id: 'rv32'; program: Rv32Instruction[] }
  | { id: 'mos6502'; program: Mos6502Instruction[] };

/** A serialized program as its own CPU accepts it, or null when it has no line or does not. */
export function checkProgram(id: ArchitectureId, raw: string | null): CheckedProgram | null {
  const checked: CheckedProgram =
    id === 'x86'
      ? { id, program: parseProgram(raw, X86.isValid) }
      : id === 'rv32'
        ? { id, program: parseProgram(raw, RV32.isValid) }
        : { id, program: parseProgram(raw, MOS6502.isValid) };
  return checked.program.length > 0 ? checked : null;
}
