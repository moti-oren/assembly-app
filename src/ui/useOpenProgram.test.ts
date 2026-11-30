import { describe, expect, it, vi } from 'vitest';
import { givenLines, type Challenge, type ChallengeInstruction } from '@/core/shared/challenge';
import { COMPARISON_TASKS } from '@/core/comparisonTasks';
import { MOS6502 } from '@/core/mos6502/architecture';
import { RV32 } from '@/core/rv32/architecture';
import type { CpuState } from '@/core/shared/state';
import { X86 } from '@/core/x86/architecture';
import { ownProgram } from './useOpenProgram';

// The preferences read the window, which a test has none of.
vi.mock('./usePreferences', () => ({ usePreferences: () => ({}) }));

const IDS = ['x86', 'rv32', 'mos6502'] as const;
const CPUS = { x86: X86, rv32: RV32, mos6502: MOS6502 };

describe('ownProgram', () => {
  it('takes every example, challenge and task of the app whole', () => {
    for (const id of IDS) {
      const programs = [
        ...CPUS[id].examples.map((example) => example.program),
        ...CPUS[id].challenges.map((challenge) =>
          givenLines(challenge as unknown as Challenge<ChallengeInstruction, CpuState>)
        ),
        ...COMPARISON_TASKS.map((task) => task[id].program)
      ];
      for (const lines of programs) expect(ownProgram(id, lines).program).toEqual(lines);
    }
  });
});
