import { computed, ref, shallowRef } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { isArchitectureId, type ArchitectureId } from './architectures';
import { checkProgram, type CheckedProgram } from './checkedProgram';
import { serializeProgram } from './programStorage';
import { offered, type RecentProgram } from './recentPrograms';
import { cleanName, freeName, isEmptyWork, neighbourOf, stepFrom, usedLast } from './tabList';
import { useCpuSession, type CpuSession } from './useCpuSession';
import { usePreferences } from './usePreferences';
import type { ProgramSource } from './useProgramLines';
import { useRecentPrograms } from './useRecentPrograms';

/** How many closed tabs can be opened again with all they held. */
const CLOSED_LIMIT = 5;

/** What a program from the list of recent ones is told as: only its lines were kept. */
const RESTORED = 'Only its lines were kept: the registers, memory and history start afresh.';

/** A program to open, and what it is called. */
export interface OpenedProgram {
  source: ProgramSource;
  challenge?: string | null;
}

const isEmpty = ({ cpu }: CpuSession): boolean =>
  isEmptyWork({
    lines: cpu.program.value.length,
    executed: cpu.history.value.length + cpu.future.value.length,
    challenge: cpu.challengeId.value
  });

/**
 * The open tabs, each a CPU with its own program and history, and the one on show. With none on
 * show the start page is, over a blank CPU of the architecture chosen in the header; the first
 * work in it makes that CPU a tab. Only this changes which architecture is on show.
 */
export const useTabs = createGlobalState(() => {
  const { architecture } = usePreferences();
  const recent = useRecentPrograms();

  const tabs = shallowRef<CpuSession[]>([]);
  const activeId = ref<string | null>(null);
  /** The blank CPU of each architecture that was asked for; each stays until it becomes a tab. */
  const blanks = new Map<ArchitectureId, CpuSession>();
  const blank = shallowRef(blankOf(architecture.value));
  /** Closed tabs that can come back as they were, the last closed at the end. */
  const closed = shallowRef<CpuSession[]>([]);
  /** The tab whose name is being typed, if one is. */
  const renamingId = ref<string | null>(null);
  /** Ids whose page is not to be kept: those of the tabs that were closed or replaced. */
  const gone = shallowRef<string[]>([]);
  /** The ids of the tabs in the order they were on show, the latest at the end. */
  let order: string[] = [];

  const openIds = computed(() => new Set(tabs.value.map(({ id }) => id)));
  const active = computed(() => tabs.value.find(({ id }) => id === activeId.value) ?? null);
  /** The session on show: the active tab's, or the blank one behind the start page. */
  const shown = computed<CpuSession>(() => active.value ?? blank.value);
  const onStart = computed(() => active.value === null);
  const recentPrograms = computed(() => offered(recent.list.value, openIds.value));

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
    const lines = session.cpu.program.value;
    if (lines.length > 0) {
      const entry: RecentProgram = {
        id: session.id,
        architecture: session.architecture,
        name: session.name.value,
        program: serializeProgram(lines),
        challenge: session.cpu.challengeId.value
      };
      recent.save(entry, openIds.value);
    } else if (recent.list.value.some(({ id }) => id === session.id)) recent.remove(session.id);
  }

  /** Puts a tab on show, or with null the start page; a program left running stops. */
  function show(id: string | null): void {
    const next = tabs.value.find((tab) => tab.id === id) ?? null;
    if (shown.value !== next) shown.value.cpu.pause();
    if (next) {
      order = usedLast(order, next.id);
      architecture.value = next.architecture;
    } else blank.value = blankOf(architecture.value);
    activeId.value = next?.id ?? null;
  }

  function takenNames(): string[] {
    return [...tabs.value, ...closed.value]
      .map(({ name }) => name.value)
      .concat(recent.list.value.map(({ name }) => name));
  }

  /** Adds a tab after the one on show, or at the end from the start page, and shows it. */
  function add(session: CpuSession): void {
    const at = tabs.value.findIndex(({ id }) => id === activeId.value);
    const list = [...tabs.value];
    list.splice(at < 0 ? list.length : at + 1, 0, session);
    tabs.value = list;
    gone.value = gone.value.filter((id) => id !== session.id);
    if (session.name.value === '') session.name.value = freeName(takenNames());
    show(session.id);
    remember(session);
  }

  /** Puts another session in the place of an empty tab, which is lost. */
  function replace(empty: CpuSession, session: CpuSession): void {
    tabs.value = tabs.value.map((tab) => (tab === empty ? session : tab));
    forget(empty);
    show(session.id);
    remember(session);
  }

  function forget(session: CpuSession): void {
    gone.value = [...gone.value, session.id];
    order = order.filter((id) => id !== session.id);
    session.dispose();
  }

  /** Makes the blank CPU on show a tab: the same CPU, so what was begun in it goes on. */
  function keep(session: CpuSession = shown.value): void {
    if (session !== shown.value || openIds.value.has(session.id)) return;
    blanks.delete(session.architecture);
    add(session);
    blank.value = blankOf(session.architecture);
  }

  /** Opens a program as a tab of its own, in place of an empty one on show. */
  function open(program: CheckedProgram, opened: OpenedProgram): CpuSession {
    const session = sessionOf(program, opened);
    if (active.value && isEmpty(active.value)) replace(active.value, session);
    else add(session);
    return session;
  }

  /** Opens a recent program: the tab that holds it, if it can come back as it was. */
  function openRecent(entry: RecentProgram): void {
    if (openIds.value.has(entry.id)) return show(entry.id);
    if (closed.value.some(({ id }) => id === entry.id)) return reopen(entry.id);
    const program = checkProgram(entry.architecture, entry.program);
    if (!program) return recent.remove(entry.id);
    // A session of its own, since another window may have this one open: the entry it makes says
    // the same as the old one, which goes.
    open(program, {
      source: { name: entry.name, description: RESTORED },
      challenge: entry.challenge
    });
  }

  function close(id: string): void {
    const session = tabs.value.find((tab) => tab.id === id);
    if (!session) return;
    session.cpu.pause();
    // Another window may have dropped it from the list since it was last written.
    remember(session);
    const ids = tabs.value.map((tab) => tab.id);
    if (activeId.value === id) show(neighbourOf(ids, id));
    tabs.value = tabs.value.filter((tab) => tab !== session);
    if (isEmpty(session)) return forget(session);
    gone.value = [...gone.value, id];
    order = order.filter((other) => other !== id);
    const kept = [...closed.value, session];
    for (const old of kept.slice(0, -CLOSED_LIMIT)) old.dispose();
    closed.value = kept.slice(-CLOSED_LIMIT);
  }

  /** Opens a closed tab again as it was, by default the last one closed. */
  function reopen(id: string | undefined = closed.value.at(-1)?.id): void {
    const session = closed.value.find((each) => each.id === id);
    if (!session) return;
    closed.value = closed.value.filter((each) => each !== session);
    add(session);
  }

  /** Chooses the CPU to work on; what the tab on show holds is never lost by it. */
  function chooseCpu(id: string): void {
    if (!isArchitectureId(id) || id === shown.value.architecture) return;
    const now = active.value;
    if (now && isEmpty(now)) {
      const session = sessionOf({ id, program: [] }, null);
      session.name.value = now.name.value;
      return replace(now, session);
    }
    const last = now && [...order].reverse().find((each) => tabOf(each)?.architecture === id);
    if (last) return show(last);
    shown.value.cpu.pause();
    activeId.value = null;
    architecture.value = id;
    blank.value = blankOf(id);
  }

  function tabOf(id: string): CpuSession | undefined {
    return tabs.value.find((tab) => tab.id === id);
  }

  function rename(id: string, text: string): void {
    const name = cleanName(text);
    const session = tabOf(id);
    if (name !== null && session) session.name.value = name;
  }

  /** Goes from the start page back to the tab that was on show before it. */
  function leaveStart(): void {
    if (activeId.value === null) show(order.at(-1) ?? null);
  }

  /** Shows the tab before or after the one on show. */
  function step(delta: 1 | -1): void {
    const ids = tabs.value.map(({ id }) => id);
    const next = stepFrom(ids, activeId.value, delta);
    if (next !== null) show(next);
  }

  return {
    tabs,
    activeId,
    shown,
    onStart,
    closed,
    gone,
    renamingId,
    recentPrograms,
    show,
    keep,
    open,
    openRecent,
    close,
    reopen,
    chooseCpu,
    rename,
    leaveStart,
    step
  };
});
