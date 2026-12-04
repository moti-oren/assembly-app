/** How the program panel lays out its rows and says what their machine code is. */
import type { Messages } from './messages';
import type { LineCode } from './programCode';

type ProgramMessages = Messages['program'];

/**
 * The grid of one row of the program, a line or the end: its columns are the list's, so the
 * labels, the instructions and the bytes of every row line up.
 */
export const PROGRAM_ROW =
  'group relative col-span-full grid h-7 pointer-coarse:h-auto pointer-coarse:min-h-11 grid-cols-subgrid items-center pr-1 pl-2';

/** What the button of a line's machine code says: what pressing it does, or why it cannot. */
export function codeButtonLabel(
  label: string,
  bytes: string,
  code: LineCode,
  m: ProgramMessages['row']
): string {
  return code.problem ? m.takeApartProblem(bytes, code.problem) : m.takeApart(label, bytes);
}
