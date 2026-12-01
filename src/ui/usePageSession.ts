import {
  computed,
  hasInjectionContext,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey
} from 'vue';
import type { ArchitectureId } from './architectures';
import type { CpuSession } from './useCpuSession';
import { useShownArchitecture } from './useShownArchitecture';

const SESSION: InjectionKey<CpuSession> = Symbol('the session of the page');

/** Says whose page this is, to everything in it. */
export function providePageSession(session: CpuSession): void {
  provide(SESSION, session);
}

/** The session a CPU's page is of. */
export function usePageSession(): CpuSession {
  const session = inject(SESSION, null);
  if (!session) throw new Error('Not in the page of a session.');
  return session;
}

/**
 * The architecture of the page this is in: a page kept out of sight stays its own CPU's. A page
 * of no session, and what a page puts in the shell, go by the CPU on show.
 */
export function usePageArchitecture(): ComputedRef<ArchitectureId> {
  const own = hasInjectionContext() ? inject(SESSION, null) : null;
  const shown = useShownArchitecture();
  return computed(() => own?.architecture ?? shown.value);
}
