import { shallowRef } from 'vue';
import { createGlobalState, useEventListener } from '@vueuse/core';
import {
  loadRecent,
  onlyOpen,
  readRecent,
  withoutRecent,
  withoutWork,
  withRecent,
  type RecentProgram
} from './recentPrograms';
import { newId } from './newId';
import { STORAGE_KEYS } from './storageKeys';

function load(): RecentProgram[] {
  try {
    return loadRecent(localStorage, newId);
  } catch {
    // No storage here (a private window that blocks it, a test): nothing to offer.
    return [];
  }
}

/**
 * The programs worked on, remembered. Another window of the app may be writing the same list, so
 * every change is made to what storage holds by then, never to what this window last saw.
 */
export const useRecentPrograms = createGlobalState(() => {
  const list = shallowRef<RecentProgram[]>(load());

  function change(edit: (now: RecentProgram[]) => RecentProgram[]): void {
    let now = list.value;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.recent);
      if (raw !== null) now = readRecent(raw);
    } catch {
      // Storage cannot be read: the list of this visit is all there is.
    }
    list.value = edit(now);
    try {
      localStorage.setItem(STORAGE_KEYS.recent, JSON.stringify(list.value));
    } catch {
      // Storage is full or blocked: the programs still work, they are only not remembered.
    }
  }

  /** Keeps a program, the latest one; `open` are the ids of those open in this window. */
  function save(entry: RecentProgram, open: ReadonlySet<string>): void {
    change((now) => withRecent(now, entry, open));
  }

  function remove(id: string): void {
    change((now) => withoutRecent(now, id));
  }

  /** Forgets one program the user asked to remove, and the closed ones that say the same. */
  function forget(id: string, open: ReadonlySet<string>): void {
    change((now) => withoutWork(now, id, open));
  }

  /** Forgets every program but those open in this window. */
  function clear(open: ReadonlySet<string>): void {
    change((now) => onlyOpen(now, open));
  }

  useEventListener(
    typeof window === 'undefined' ? undefined : window,
    'storage',
    (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.recent) list.value = readRecent(event.newValue);
    }
  );

  return { list, save, remove, forget, clear };
});
