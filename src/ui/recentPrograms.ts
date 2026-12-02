import { ARCHITECTURE_CHOICES, isArchitectureId, type ArchitectureId } from './architectures';
import { checkProgram } from './checkedProgram';
import { programKey } from './programStorage';
import { STORAGE_KEYS } from './storageKeys';
import { isStoredText, readStoredRecord } from './storedRecord';

/** A program worked on before, as storage keeps it: the lines only, never the CPU's state. */
export interface RecentProgram {
  /** The session that wrote it; a program opened from here is the same session again. */
  id: string;
  architecture: ArchitectureId;
  name: string;
  /** The serialized lines, which the architecture accepts. */
  program: string;
  /** The challenge it is for; null for none. */
  challenge: string | null;
}

/** How many programs that are not open are kept, and how many a short list shows. */
export const RECENT_LIMIT = 12;
export const RECENT_SHOWN = 5;

/** What a program is called that an older version of the app kept, which named none. */
const MIGRATED_NAME = 'Program from last time';

function isRecent(value: unknown): value is RecentProgram {
  if (typeof value !== 'object' || value === null) return false;
  const { id, architecture, name, program, challenge } = value as Record<string, unknown>;
  return (
    typeof id === 'string' &&
    isArchitectureId(architecture) &&
    typeof name === 'string' &&
    typeof program === 'string' &&
    (challenge === null || typeof challenge === 'string') &&
    checkProgram(architecture, program) !== null
  );
}

/** Reads the list back, dropping whatever is not a program its CPU accepts. */
export function readRecent(raw: string | null): RecentProgram[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const ids = new Set<string>();
    return parsed
      .filter(isRecent)
      .filter(({ id }) => !ids.has(id) && ids.add(id))
      .map(({ id, architecture, name, program, challenge }) => ({
        id,
        architecture,
        name,
        program,
        challenge
      }));
  } catch {
    // Not JSON: nothing to read back.
    return [];
  }
}

/** Whether two entries hold the same lines of the same CPU, for the same challenge. */
function sameWork(one: RecentProgram, other: RecentProgram): boolean {
  return (
    one.architecture === other.architecture &&
    one.program === other.program &&
    one.challenge === other.challenge
  );
}

/** Keeps the open programs, and as many of the others as there is room for. */
function capped(list: readonly RecentProgram[], open: ReadonlySet<string>): RecentProgram[] {
  let closed = 0;
  return list.filter(({ id }) => open.has(id) || ++closed <= RECENT_LIMIT);
}

/**
 * The list with `entry` first, in place of what it was. A program that is not open and says the
 * same as it is dropped, so loading an example again does not fill the list with it.
 */
export function withRecent(
  list: readonly RecentProgram[],
  entry: RecentProgram,
  open: ReadonlySet<string>
): RecentProgram[] {
  const others = list.filter(
    (other) => other.id !== entry.id && (open.has(other.id) || !sameWork(other, entry))
  );
  return capped([entry, ...others], open);
}

export function withoutRecent(list: readonly RecentProgram[], id: string): RecentProgram[] {
  return list.filter((entry) => entry.id !== id);
}

/**
 * The list without the program `id`, and without the closed ones that say the same: offered one at
 * a time, the next of them would take its place.
 */
export function withoutWork(
  list: readonly RecentProgram[],
  id: string,
  open: ReadonlySet<string>
): RecentProgram[] {
  const gone = list.find((entry) => entry.id === id);
  if (!gone) return [...list];
  return list.filter((entry) => entry.id !== id && (open.has(entry.id) || !sameWork(entry, gone)));
}

/** What is asked before programs are removed: the one given, or with null all `count` of them. */
export function removalQuestion(entry: RecentProgram | null, count: number) {
  const tail = "Open tabs are not touched. This can't be undone.";
  if (entry) {
    return {
      title: `Remove “${entry.name}”?`,
      description: `It is removed from this browser. ${tail}`,
      keep: 'Keep it',
      remove: 'Remove it'
    };
  }
  return {
    title: 'Clear the recent programs?',
    description: `${removedText(count)} ${tail}`,
    keep: 'Keep the list',
    remove: 'Clear the list'
  };
}

/** What clearing the list takes, in words. */
export function removedText(count: number): string {
  const programs = count === 1 ? 'program is' : 'programs are';
  return `${count} ${programs} removed from this browser.`;
}

/** What is left when the recent programs are cleared: those open in a tab, which stay. */
export function onlyOpen(
  list: readonly RecentProgram[],
  open: ReadonlySet<string>
): RecentProgram[] {
  return list.filter(({ id }) => open.has(id));
}

/**
 * What is offered to open: the programs that are not open already, the latest first. Two that were
 * open together may have come to say the same; only the later is offered.
 */
export function offered(
  list: readonly RecentProgram[],
  open: ReadonlySet<string>
): RecentProgram[] {
  const closed = list.filter(({ id }) => !open.has(id));
  return closed.filter((entry, at) => closed.findIndex((other) => sameWork(other, entry)) === at);
}

/** How long a program is, in words: `4 lines`. */
export function linesText({ program }: RecentProgram): string {
  const lines = (JSON.parse(program) as unknown[]).length;
  return lines === 1 ? '1 line' : `${lines} lines`;
}

/** The programs an older version kept, one for each architecture, with its challenge. */
function oldPrograms(storage: Pick<Storage, 'getItem'>, newId: () => string): RecentProgram[] {
  const raw = storage.getItem(STORAGE_KEYS.challenge);
  const challenges = raw === null ? {} : readStoredRecord(raw, isStoredText);
  return ARCHITECTURE_CHOICES.flatMap(({ id: architecture }) => {
    const program = storage.getItem(programKey(architecture));
    if (program === null || !checkProgram(architecture, program)) return [];
    const challenge = challenges[architecture] ?? null;
    return [{ id: newId(), architecture, name: MIGRATED_NAME, program, challenge }];
  });
}

/**
 * The list in storage. The first time, it is made of the programs an older version kept, which
 * are removed from their own places only once they are safely in the list.
 */
export function loadRecent(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  newId: () => string
): RecentProgram[] {
  const raw = storage.getItem(STORAGE_KEYS.recent);
  if (raw !== null) return readRecent(raw);
  const list = oldPrograms(storage, newId);
  if (list.length === 0) return list;
  try {
    storage.setItem(STORAGE_KEYS.recent, JSON.stringify(list));
  } catch {
    // Storage is full: the programs stay where they were, and this visit still offers them.
    return list;
  }
  for (const { architecture } of list) storage.removeItem(programKey(architecture));
  storage.removeItem(STORAGE_KEYS.challenge);
  return list;
}
