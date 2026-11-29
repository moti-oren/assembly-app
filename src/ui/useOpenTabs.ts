import { computed, ref, shallowRef } from 'vue';
import type { ArchitectureId } from './architectures';
import type { CheckedProgram } from './checkedProgram';
import { usedLast } from './tabList';
import { recentEntryOf, useCpuSession, type CpuSession } from './useCpuSession';
import { usePreferences } from './usePreferences';
import type { ProgramSource } from './useProgramLines';
import { useRecentPrograms } from './useRecentPrograms';

/** What a program that is opened is called, and what it is for. */
export interface OpenedProgram {
  source: ProgramSource;
  challenge?: string | null;
}

/**
 * Which sessions are open and which is on show: with none, the blank CPU of the architecture
 * chosen in the header. `nameFor` names a session that becomes a tab without a name of its own.
 */
export function useOpenTabs(nameFor: () => string) {
  const { architecture } = usePreferences();
  const recent = useRecentPrograms();

  const tabs = shallowRef<CpuSession[]>([]);
  const activeId = ref<string | null>(null);
  /** The blank CPU of each architecture that was asked for; each stays until it becomes a tab. */
  const blanks = new Map<ArchitectureId, CpuSession>();
  const blank = shallowRef(blankOf(architecture.value));
  /** Ids whose page is not to be kept: those of the tabs that were closed or replaced. */
  const gone = shallowRef<string[]>([]);
  /** The ids of the tabs in the order they were on show, the latest at the end. */
  const order = shallowRef<string[]>([]);

  const openIds = computed(() => new Set(tabs.value.map(({ id }) => id)));
  const active = computed(() => tabs.value.find(({ id }) => id === activeId.value) ?? null);
  /** The session on show: the active tab's, or the blank one behind the start page. */
  const shown = computed<CpuSession>(() => active.value ?? blank.value);

  function sessionOf(program: CheckedProgram, opened: OpenedProgram | null): CpuSession {
    return useCpuSession(program, {
      name: opened?.source.name,
      source: opened?.source,
      challenge: opened?.challenge,
      onChange: remember,
      onWork: (session) => {
        if (session === blank.value) keep(session);
      }
    });
  }

  function blankOf(id: ArchitectureId): CpuSession {
    const found = blanks.get(id) ?? sessionOf({ id, program: [] }, null);
    blanks.set(id, found);
    return found;
  }

  /** Keeps an open tab's program in the recent ones; one without a line has nothing to keep. */
  function remember(session: CpuSession): void {
    if (!openIds.value.has(session.id)) return;
    const entry = recentEntryOf(session);
    if (entry) recent.save(entry, openIds.value);
    else if (recent.list.value.some(({ id }) => id === session.id)) recent.remove(session.id);
  }

  /** Puts a tab on show, or with null the start page; a program left running stops. */
  function show(id: string | null): void {
    const next = tabs.value.find((tab) => tab.id === id) ?? null;
    if (shown.value !== next) shown.value.cpu.pause();
    if (next) {
      order.value = usedLast(order.value, next.id);
      architecture.value = next.architecture;
    } else blank.value = blankOf(architecture.value);
    activeId.value = next?.id ?? null;
  }

  /** Shows the start page, over the blank CPU of an architecture. */
  function showBlank(id: ArchitectureId): void {
    shown.value.cpu.pause();
    activeId.value = null;
    architecture.value = id;
    blank.value = blankOf(id);
  }

  /** Adds a tab after the one on show, or at the end from the start page, and shows it. */
  function add(session: CpuSession): void {
    const at = tabs.value.findIndex(({ id }) => id === activeId.value);
    const list = [...tabs.value];
    list.splice(at < 0 ? list.length : at + 1, 0, session);
    tabs.value = list;
    gone.value = gone.value.filter((id) => id !== session.id);
    if (session.name.value === '') session.name.value = nameFor();
    show(session.id);
    remember(session);
  }

  /** Takes a tab away, whose page is not kept any more. */
  function remove(session: CpuSession): void {
    tabs.value = tabs.value.filter((tab) => tab !== session);
    letGo(session);
  }

  function letGo({ id }: CpuSession): void {
    gone.value = [...gone.value, id];
    order.value = order.value.filter((other) => other !== id);
  }

  /** Puts another session in the place of an empty tab, which is lost. */
  function replace(empty: CpuSession, session: CpuSession): void {
    tabs.value = tabs.value.map((tab) => (tab === empty ? session : tab));
    letGo(empty);
    empty.dispose();
    show(session.id);
    remember(session);
  }

  /** Makes the blank CPU on show a tab: the same CPU, so what was begun in it goes on. */
  function keep(session: CpuSession = shown.value): void {
    if (session !== shown.value || openIds.value.has(session.id)) return;
    blanks.delete(session.architecture);
    add(session);
    blank.value = blankOf(session.architecture);
  }

  return {
    tabs,
    activeId,
    gone,
    order,
    openIds,
    active,
    shown,
    sessionOf,
    remember,
    show,
    showBlank,
    add,
    remove,
    replace,
    keep
  };
}
