import { createGlobalState, useLocalStorage } from '@vueuse/core';
import { STORAGE_KEYS } from './storageKeys';
import { isStoredCount, readStoredRecord } from './storedRecord';
import { useLazyOpen } from './useLazyOpen';

const write = (value: object) => JSON.stringify(value);

/**
 * The challenges across the three CPUs: whether their list is open, and the ones that were solved,
 * which are remembered. The one a program is for is its CPU's own (`challengeId`).
 */
export const useChallenges = createGlobalState(() => {
  const { open, wanted } = useLazyOpen();
  /** For each challenge solved, the fewest lines it took. */
  const solved = useLocalStorage<Record<string, number>>(
    STORAGE_KEYS.challengesSolved,
    {},
    { serializer: { read: (raw) => readStoredRecord(raw, isStoredCount), write } }
  );

  /** Keeps a solution that took fewer lines than the one remembered. */
  function markSolved(id: string, lines: number): void {
    const best = solved.value[id];
    if (best !== undefined && best <= lines) return;
    solved.value = { ...solved.value, [id]: lines };
  }

  return { open, wanted, solved, markSolved };
});
