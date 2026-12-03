import { CYCLE_PHASES, type CyclePhase } from '@/core/shared/cycle';
import type { Messages } from './messages';

type TransportMessages = Messages['transport'];

/** What the phase button says: the phase it runs next and its place among the three. */
export interface PhaseLabel {
  name: string;
  /** `1/3`, `2/3` or `3/3`. */
  place: string;
  /** For a screen reader; it starts with the text on the button, so speech input finds it. */
  spoken: string;
}

/** The label of the phase button, given the phase the line has reached (null between lines). */
export function nextPhaseLabel(reached: CyclePhase | null, m: TransportMessages): PhaseLabel {
  const index = reached === null ? 0 : (CYCLE_PHASES.indexOf(reached) + 1) % CYCLE_PHASES.length;
  const name = m.phase.names[CYCLE_PHASES[index]];
  const place = `${index + 1}/${CYCLE_PHASES.length}`;
  return { name, place, spoken: m.phase.spoken(name, place) };
}

/** How the phase button is laid out: its classes, its icon, and where its place stands. */
export interface PhaseButtonLayout {
  classes: string;
  icon: boolean;
  /** `none`: an icon alone, no name; `before` the name on a phone; `after` it on a desktop. */
  place: 'none' | 'before' | 'after';
}

/**
 * The phase button on a desktop has room for its name and place; a phone's has the place first,
 * and once the program has ended it gives its room to Run again and is an icon.
 */
export function phaseButtonLayout(compact: boolean, ended: boolean): PhaseButtonLayout {
  if (!compact) return { classes: 'w-34', icon: true, place: 'after' };
  if (ended) return { classes: 'size-11 justify-center p-0', icon: true, place: 'none' };
  return { classes: 'h-11 w-25 gap-1.5 px-2.5', icon: false, place: 'before' };
}

/** Why the buttons that step and run the program are off, or null when they are on. */
export function blockedReason(
  finished: boolean,
  empty: boolean,
  m: TransportMessages
): string | null {
  if (!finished) return null;
  return empty ? m.blocked.empty : m.blocked.ended;
}
