import { computed, ref } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { isArchitectureId } from './architectures';
import { checkProgram, type CheckedProgram } from './checkedProgram';
import { offered, type RecentProgram } from './recentPrograms';
import { cleanName, freeName, isEmptyWork, neighbourOf, stepFrom } from './tabList';
import { useClosedTabs } from './useClosedTabs';
import type { CpuSession } from './useCpuSession';
import { useOpenTabs, type OpenedProgram } from './useOpenTabs';
import { useRecentPrograms } from './useRecentPrograms';

/** What a program from the list of recent ones is told as: only its lines were kept. */
const RESTORED = 'Only its lines were kept: the registers, memory and history start afresh.';

const isEmpty = ({ cpu }: CpuSession): boolean =>
  isEmptyWork({
    lines: cpu.program.value.length,
    executed: cpu.history.value.length + cpu.future.value.length,
    challenge: cpu.challengeId.value
  });

/**
 * The open tabs, each a CPU with its own program and history, and what is done with them. With
 * none on show the start page is, over a blank CPU of the architecture chosen in the header; the
 * first work in it makes that CPU a tab.
 */
export const useTabs = createGlobalState(() => {
  const recent = useRecentPrograms();
  const open = useOpenTabs(() => freeName(takenNames()));
  const { closed, ...closedTabs } = useClosedTabs();
  const { tabs, activeId, order, active, shown, show, showBlank, add, replace } = open;

  /** The tab whose name is being typed, if one is. */
  const renamingId = ref<string | null>(null);
  const onStart = computed(() => active.value === null);
  const recentPrograms = computed(() => offered(recent.list.value, open.openIds.value));

  const tabOf = (id: string): CpuSession | undefined => tabs.value.find((tab) => tab.id === id);

  function takenNames(): string[] {
    return [...tabs.value, ...closed.value]
      .map(({ name }) => name.value)
      .concat(recent.list.value.map(({ name }) => name));
  }

  /** Opens a program as a tab of its own, in place of an empty one on show. */
  function openProgram(program: CheckedProgram, opened: OpenedProgram): CpuSession {
    const session = open.sessionOf(program, opened);
    if (active.value && isEmpty(active.value)) replace(active.value, session);
    else add(session);
    return session;
  }

  /** Opens a recent program: the tab that holds it, if it can come back as it was. */
  function openRecent(entry: RecentProgram): void {
    if (tabOf(entry.id)) return show(entry.id);
    if (closedTabs.has(entry.id)) return reopen(entry.id);
    const program = checkProgram(entry.architecture, entry.program);
    if (!program) return recent.remove(entry.id);
    // A session of its own, since another window may have this one open: the entry it makes says
    // the same as the old one, which goes.
    openProgram(program, {
      source: { name: entry.name, description: RESTORED },
      challenge: entry.challenge
    });
  }

  function close(id: string): void {
    const session = tabOf(id);
    if (!session) return;
    session.cpu.pause();
    // Another window may have dropped it from the list since it was last written.
    open.remember(session);
    if (activeId.value === id) {
      show(
        neighbourOf(
          tabs.value.map((tab) => tab.id),
          id
        )
      );
    }
    open.remove(session);
    if (isEmpty(session)) session.dispose();
    else closedTabs.push(session);
  }

  /** Opens a closed tab again as it was, by default the last one closed. */
  function reopen(id?: string): void {
    const session = closedTabs.take(id);
    if (session) add(session);
  }

  /** Forgets the recent programs; the open tabs and their programs stay. */
  function clearRecent(): void {
    recent.clear(open.openIds.value);
  }

  /** Chooses the CPU to work on; what the tab on show holds is never lost by it. */
  function chooseCpu(id: string): void {
    if (!isArchitectureId(id) || id === shown.value.architecture) return;
    const now = active.value;
    if (now && isEmpty(now)) {
      const session = open.sessionOf({ id, program: [] }, null);
      session.name.value = now.name.value;
      return replace(now, session);
    }
    const last = now && [...order.value].reverse().find((each) => tabOf(each)?.architecture === id);
    if (last) show(last);
    else showBlank(id);
  }

  function rename(id: string, text: string): void {
    const name = cleanName(text);
    const session = tabOf(id);
    if (name !== null && session) session.name.value = name;
  }

  /** Goes from the start page back to the tab that was on show before it. */
  function leaveStart(): void {
    if (activeId.value === null) show(order.value.at(-1) ?? null);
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
    gone: open.gone,
    renamingId,
    recentPrograms,
    show,
    keep: open.keep,
    open: openProgram,
    openRecent,
    clearRecent,
    close,
    reopen,
    chooseCpu,
    rename,
    leaveStart,
    step
  };
});
