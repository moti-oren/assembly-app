import { formatLabel } from '@/core/shared/program';

/** A change to the program's lines that a screen reader would not hear of by itself. */
export type LineChange =
  { kind: 'moved'; from: number; to: number } | { kind: 'removed'; line: number };

/** A change in words. */
export function changeSaid(change: LineChange): string {
  return change.kind === 'moved'
    ? `${formatLabel(change.from)} moved to ${formatLabel(change.to)}`
    : `${formatLabel(change.line)} deleted`;
}

/** Where new lines go, in words: before line `insertAt`, or at the end for null. */
export function insertionSaid(insertAt: number | null): string {
  return insertAt === null
    ? 'New lines go at the end of the program'
    : `New lines go above ${formatLabel(insertAt)}`;
}
