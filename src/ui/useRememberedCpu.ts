import { watch } from 'vue';
import type { Architecture } from '@/core/shared/architecture';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { ProgramInstruction } from '@/core/shared/program';
import type { CpuState } from '@/core/shared/state';
import { readStoredProgram, writeStoredProgram } from './programStorage';
import { useChallenges } from './useChallenges';
import { useCpu } from './useCpu';

/** What a program that came back from the last visit is told as: only its lines were kept. */
const RESTORED = {
  name: 'Your program from last time',
  description: 'Only its lines were kept: the registers, memory and history start afresh.'
};

/** A CPU that starts with the program and the challenge of the last visit, and keeps them. */
export function useRememberedCpu<
  Instruction extends ProgramInstruction,
  State extends CpuState,
  Record extends ExecutionRecord<Instruction>
>(architecture: Architecture<Instruction, State, Record>) {
  const lines = readStoredProgram(architecture.id, architecture.isValid);
  const cpu = useCpu(architecture, {
    program: { lines, source: lines.length > 0 ? RESTORED : null },
    challengeId: useChallenges().idOf(architecture.id)
  });
  watch(cpu.program, (program) => writeStoredProgram(architecture.id, program));
  return cpu;
}
