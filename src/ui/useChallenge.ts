import { computed, nextTick, ref, watch } from 'vue';
import {
  checkChallenge,
  givenLines,
  type Challenge,
  type ChallengeInstruction
} from '@/core/shared/challenge';
import type { ExecutionRecord } from '@/core/shared/executionRecord';
import type { CpuState } from '@/core/shared/state';
import { analytics } from './analyticsClient';
import type { ArchitectureId } from './architectures';
import { nextChallenge } from './challengeView';
import type { PaletteCommand } from './paletteCommand';
import { sound } from './soundEngine';
import { useChallenges } from './useChallenges';
import type { CpuOf } from './useCpu';
import { useOpenProgram } from './useOpenProgram';
import { useReplaceGuard } from './useReplaceGuard';

/** The focus goes to a challenge's panel once it starts, where its task and goals are read. */
export function focusChallenge(): void {
  document.querySelector<HTMLElement>('[data-challenge-panel]')?.focus();
}

/**
 * Starts a CPU's challenge over, in the same tab; an attempt that would be lost is asked about
 * first. `onStarted` runs once it has started, which is not at once when it is asked.
 */
export function restartChallenge<
  Instruction extends ChallengeInstruction,
  State extends CpuState,
  Record extends ExecutionRecord<Instruction>
>(cpu: CpuOf<Instruction, State, Record>, onStarted?: () => void): void {
  const challenge = cpu.architecture.challenges.find((each) => each.id === cpu.challengeId.value);
  if (!challenge) return;
  const lines = givenLines(challenge);
  useReplaceGuard().guard(cpu.program.value, lines, challenge.title, () => {
    cpu.loadProgram(lines, { name: challenge.title, description: challenge.brief });
    onStarted?.();
  });
}

/**
 * The challenge a CPU's program is for, judged again whenever the program changes. The judging
 * runs the program on a CPU of its own, so the one on show is never touched.
 */
export function useChallenge<
  Instruction extends ChallengeInstruction,
  State extends CpuState,
  Record extends ExecutionRecord<Instruction>
>(cpu: CpuOf<Instruction, State, Record>) {
  const { architecture } = cpu;
  const challenges = useChallenges();
  const { openChallenge } = useOpenProgram();
  const hintShown = ref(false);

  const challenge = computed<Challenge<Instruction, State> | null>(() => {
    return architecture.challenges.find((each) => each.id === cpu.challengeId.value) ?? null;
  });
  const result = computed(
    () => challenge.value && checkChallenge(architecture, challenge.value, cpu.program.value)
  );
  const given = computed(() => (challenge.value ? givenLines(challenge.value).length : 0));

  watch(
    () => challenge.value?.id,
    () => {
      hintShown.value = false;
    }
  );

  // A solution is remembered with the lines it took, and a shorter one after it too; one that
  // was already there when the page opened counts as well.
  watch(
    () => (result.value?.solved ? result.value.lines : null),
    (lines) => {
      if (lines !== null && challenge.value) challenges.markSolved(challenge.value.id, lines);
    },
    { immediate: true }
  );

  watch(
    () => result.value?.solved ?? false,
    (solved) => {
      if (!solved || !challenge.value) return;
      sound.play('call');
      analytics.track({
        name: 'challenge-solved',
        architecture: architecture.id,
        challenge: challenge.value.id
      });
    }
  );

  const restart = (): void => restartChallenge(cpu);

  /** The challenge to go on to, offered once this one is solved. */
  const next = computed(() =>
    result.value?.solved ? nextChallenge(architecture.challenges, challenge.value?.id) : null
  );

  /** Goes on, and puts the focus on the new challenge's panel: the button pressed is gone. */
  function startNext(): void {
    if (!next.value) return;
    openChallenge(architecture.id as ArchitectureId, next.value.id);
    void nextTick(focusChallenge);
  }

  /** The palette's way on, while there is one. */
  const commands = computed<PaletteCommand[]>(() =>
    next.value
      ? [{ group: 'Program', label: `Next challenge: ${next.value.title}`, run: startNext }]
      : []
  );

  return { challenge, result, given, hintShown, restart, next, startNext, commands };
}
