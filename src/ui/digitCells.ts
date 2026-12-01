/** One character of a number on show. */
export interface DigitCell {
  char: string;
  /** Its place in the number, from the right: a number that gains a digit keeps its low ones. */
  place: number;
  marked: boolean;
  /** Its mark comes or goes, so it waits for a value in flight to land. */
  waits: boolean;
}

/** Which way a character rolls: up to a higher one, down to a lower one. */
export type DigitDirection = 'up' | 'down';

/** The characters of `text`; `marks` has a '1' where one is marked, `before` is what was on show. */
export function digitCells(
  text: string,
  marks: string,
  before: readonly DigitCell[] = []
): DigitCell[] {
  return [...text].map((char, index) => {
    const place = text.length - index;
    const marked = marks[index] === '1';
    const was = before.some((cell) => cell.place === place && cell.marked);
    return { char, place, marked, waits: marked || was };
  });
}

/** Which way each place whose character changed rolls. */
export function digitDirections(previous: string, next: string): Record<number, DigitDirection> {
  const directions: Record<number, DigitDirection> = {};
  for (let place = 1; place <= next.length; place++) {
    const before = previous[previous.length - place];
    const after = next[next.length - place]!;
    if (before !== undefined && before !== after) {
      directions[place] = after > before ? 'up' : 'down';
    }
  }
  return directions;
}
