import { formatLabel } from '@/core/shared/program';
import type { Messages } from './messages';

/** A change to the program's lines that a screen reader would not hear of by itself. */
export type LineChange =
  { kind: 'moved'; from: number; to: number } | { kind: 'removed'; line: number };

type NewsMessages = Messages['program']['news'];

/** A change in words. */
export function changeSaid(change: LineChange, m: NewsMessages): string {
  return change.kind === 'moved'
    ? m.moved(formatLabel(change.from), formatLabel(change.to))
    : m.deleted(formatLabel(change.line));
}

/** Where new lines go, in words: before line `insertAt`, or at the end for null. */
export function insertionSaid(insertAt: number | null, m: NewsMessages): string {
  return insertAt === null ? m.atEnd : m.above(formatLabel(insertAt));
}
