import { shallowRef } from 'vue';
import type { CpuSession } from './useCpuSession';

/** How many closed tabs can be opened again with all they held. */
const CLOSED_LIMIT = 5;

/** The tabs closed in this visit that can come back as they were, the last closed at the end. */
export function useClosedTabs() {
  const closed = shallowRef<CpuSession[]>([]);

  /** Keeps a closed tab; the oldest past the limit is gone for good. */
  function push(session: CpuSession): void {
    const kept = [...closed.value, session];
    for (const old of kept.slice(0, -CLOSED_LIMIT)) old.dispose();
    closed.value = kept.slice(-CLOSED_LIMIT);
  }

  function has(id: string): boolean {
    return closed.value.some((session) => session.id === id);
  }

  /** Takes one out to be opened again, by default the last one closed. */
  function take(id: string | undefined = closed.value.at(-1)?.id): CpuSession | null {
    const session = closed.value.find((each) => each.id === id) ?? null;
    if (session) closed.value = closed.value.filter((each) => each !== session);
    return session;
  }

  return { closed, push, has, take };
}
