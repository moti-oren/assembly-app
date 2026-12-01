import { describe, expect, it, vi } from 'vitest';
import { effectScope, ref, shallowRef } from 'vue';
import { X86 } from '@/core/x86/architecture';
import { useCpu } from './useCpu';
import type { SessionCpu } from './useCpuSession';
import { useHeldMoments, useTopicMoments } from './useTopicMoments';

// The preferences read the window, which a test has none of.
vi.mock('./usePreferences', async () => {
  const vue = await import('vue');
  return { usePreferences: () => ({ runSpeed: vue.ref('normal') }) };
});

// Moving a CPU stops its run, whose timer is the window's.
vi.stubGlobal('window', globalThis);

const add = X86.examples
  .flatMap((example) => example.program)
  .find((line) => line.mnemonic === 'add')!;

const session = (): SessionCpu => ({
  architecture: 'x86',
  cpu: effectScope(true).run(() => useCpu(X86))!
});

describe('useTopicMoments', () => {
  it('follows the CPU on show, and each CPU apart from another of its architecture', () => {
    const first = session();
    const second = session();
    const shown = shallowRef(first);
    const moments = useTopicMoments(() => shown.value);
    if (first.architecture === 'x86') first.cpu.run([add]);
    expect(moments.circuit.value.link).not.toBeNull();
    shown.value = second;
    expect(moments.circuit.value.link).toBeNull();
    shown.value = first;
    expect(moments.circuit.value.link).not.toBeNull();
  });

  it('moves the CPU on show through its history', () => {
    const first = session();
    const second = session();
    if (first.architecture !== 'x86' || second.architecture !== 'x86') return;
    first.cpu.run([add]);
    second.cpu.run([add]);
    const shown = shallowRef<SessionCpu>(second);
    useTopicMoments(() => shown.value).seek(0);
    expect(second.cpu.history.value).toHaveLength(0);
    expect(first.cpu.history.value).toHaveLength(1);
  });

  it('stays as it was for a page out of sight, and catches up as that comes back', () => {
    const cpu = session();
    if (cpu.architecture !== 'x86') return;
    const onShow = ref(true);
    const { circuit } = useHeldMoments(
      useTopicMoments(() => cpu),
      () => onShow.value
    );
    const before = circuit.value;
    onShow.value = false;
    cpu.cpu.run([add]);
    expect(circuit.value).toBe(before);
    onShow.value = true;
    expect(circuit.value.position).toBe(1);
  });
});
