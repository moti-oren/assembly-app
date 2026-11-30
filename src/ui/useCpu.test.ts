import { describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';
import { givenLines } from '@/core/shared/challenge';
import type { Instruction } from '@/core/x86/instructions';
import { X86 } from '@/core/x86/architecture';
import { useCpu, type CpuStart } from './useCpu';

// The preferences read the window, which a test has none of.
vi.mock('./usePreferences', async () => {
  const vue = await import('vue');
  return { usePreferences: () => ({ runSpeed: vue.ref('normal') }) };
});

const example = X86.examples[0]!;
const source = { name: example.name, description: example.description };

/** A CPU in a scope of its own, as a page gives it one. */
const cpuOf = (start: CpuStart<Instruction> = {}) =>
  effectScope(true).run(() => useCpu(X86, start))!;

describe('useCpu', () => {
  it('starts empty, with no challenge', () => {
    const cpu = cpuOf();
    expect(cpu.program.value).toEqual([]);
    expect(cpu.programSource.value).toBeNull();
    expect(cpu.challengeId.value).toBeNull();
  });

  it('starts at the first line of the program it is given', () => {
    const cpu = cpuOf({ program: { lines: example.program, source } });
    expect(cpu.program.value).toEqual(example.program);
    expect(cpu.programSource.value).toEqual(source);
    expect(cpu.nextLine.value).toBe(0);
    expect(cpu.finished.value).toBe(false);
  });

  it('keeps its program apart from the one it was given', () => {
    const cpu = cpuOf({ program: { lines: example.program, source } });
    const before = example.program.length;
    cpu.removeProgramLine(0);
    expect(cpu.program.value).toHaveLength(before - 1);
    expect(example.program).toHaveLength(before);
  });

  it('locks the given lines of the challenge it starts with, until that is left', () => {
    const challenge = X86.challenges.find((each) => givenLines(each).length > 0)!;
    const given = givenLines(challenge);
    const challengeId = ref<string | null>(challenge.id);
    const cpu = cpuOf({ program: { lines: given, source: null }, challengeId });
    expect(cpu.lockedLines.value).toBe(given.length);
    challengeId.value = null;
    expect(cpu.lockedLines.value).toBe(0);
  });

  it('runs apart from another CPU of the same architecture', () => {
    const program = { lines: example.program, source };
    const first = cpuOf({ program });
    const second = cpuOf({ program });
    first.run([example.program[0]!]);
    expect(first.history.value).toHaveLength(1);
    expect(second.history.value).toHaveLength(0);
    expect(second.state.registers).toEqual(X86.createState().registers);
  });
});
