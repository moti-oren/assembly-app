import { givenLines } from '@/core/shared/challenge';
import type { ProgramInstruction } from '@/core/shared/program';
import type { ComparedId } from '@/core/comparison';
import type { ComparisonTask } from '@/core/comparisonTasks';
import { MOS6502 } from '@/core/mos6502/architecture';
import { RV32 } from '@/core/rv32/architecture';
import { X86 } from '@/core/x86/architecture';
import { analytics } from './analyticsClient';
import type { ArchitectureId } from './architectures';
import { checkProgram, type CheckedProgram } from './checkedProgram';
import { serializeProgram } from './programStorage';
import type { RecentProgram } from './recentPrograms';
import type { OpenedProgram } from './useOpenTabs';
import { useTabs } from './useTabs';
import { useTopic } from './useTopic';

/** What the app itself offers for each CPU. */
const ARCHITECTURES = { x86: X86, rv32: RV32, mos6502: MOS6502 };

/** The challenges of a CPU. */
export function challengesOf(id: ArchitectureId) {
  return ARCHITECTURES[id].challenges;
}

/** Lines of the app's own lists, as the CPU they were written for takes them. */
export function ownProgram(
  id: ArchitectureId,
  lines: readonly ProgramInstruction[]
): CheckedProgram {
  return checkProgram(id, serializeProgram(lines)) ?? { id, program: [] };
}

/**
 * The ways a program of the app's own, or one from a link, is opened: each as a tab, on the CPU's
 * page, with nothing of what was open lost.
 */
export function useOpenProgram() {
  const tabs = useTabs();
  const { topic } = useTopic();

  function open(program: CheckedProgram, opened: OpenedProgram): void {
    tabs.open(program, opened);
    topic.value = 'cpu';
  }

  function openExample(id: ArchitectureId, index: number): void {
    const example = ARCHITECTURES[id].examples[index];
    if (!example) return;
    const { name, description, program } = example;
    open(ownProgram(id, program), { source: { name, description } });
    analytics.track({ name: 'example-loaded', architecture: id, example: name });
  }

  /** A task's program on one CPU, from the comparison. */
  function openSolution(task: ComparisonTask, id: ComparedId): void {
    const source = { name: task.name, description: task.lesson };
    open(ownProgram(id, task[id].program), { source });
    analytics.track({ name: 'solution-loaded', architecture: id, task: task.id });
  }

  function openShared(shared: CheckedProgram): void {
    open(shared, { source: { name: 'Shared program', description: 'Opened from a link.' } });
    analytics.track({ name: 'link-opened', architecture: shared.id });
  }

  /** A challenge, with its given lines. */
  function openChallenge(id: ArchitectureId, challengeId: string): void {
    const challenge = ARCHITECTURES[id].challenges.find((each) => each.id === challengeId);
    if (!challenge) return;
    const source = { name: challenge.title, description: challenge.brief };
    const given = givenLines(challenge as Parameters<typeof givenLines>[0]);
    open(ownProgram(id, given), { source, challenge: challengeId });
    analytics.track({ name: 'challenge-started', architecture: id, challenge: challengeId });
  }

  /** One of the programs worked on before. */
  function openRecent(entry: RecentProgram): void {
    tabs.openRecent(entry);
    topic.value = 'cpu';
  }

  return { openRecent, openExample, openSolution, openShared, openChallenge };
}
