/** What the confirm dialogs ask, in words. */
import { plural } from '@/core/shared/challenge';

export interface ConfirmQuestion {
  title: string;
  description: string;
  /** The button that changes nothing. */
  keep: string;
  /** The button that does it. */
  action: string;
}

export function clearProgramQuestion(lines: number): ConfirmQuestion {
  return {
    title: `Clear all ${plural(lines, 'line')}?`,
    description: "The program can't be restored with Undo.",
    keep: 'Keep the program',
    action: 'Clear the program'
  };
}

/** `instructions` is how many the history holds, undone ones included. */
export function resetCpuQuestion(instructions: number): ConfirmQuestion {
  return {
    title: 'Reset the CPU?',
    description:
      'Registers, flags and memory go back to their start values, and the history is cleared ' +
      `(${plural(instructions, 'instruction')}). The program is kept. This can't be undone.`,
    keep: 'Keep the current state',
    action: 'Reset the CPU'
  };
}

export const clearEverythingQuestion: ConfirmQuestion = {
  title: 'Clear everything saved?',
  description:
    'The programs you worked on, the settings and the panel layout are removed from this ' +
    "browser, and the page starts again as on a first visit. This can't be undone.",
  keep: 'Keep everything',
  action: 'Clear everything'
};

/** `asked` is null until a replacement was first asked about, and the dialog is closed till then. */
export function replaceProgramQuestion(
  asked: { name: string; lines: number } | null
): ConfirmQuestion {
  return {
    title: 'Replace your program?',
    description: asked
      ? `“${asked.name}” takes the place of your ${plural(asked.lines, 'line')} and starts the ` +
        "CPU afresh. Your program can't be restored with Undo."
      : '',
    keep: 'Keep my program',
    action: 'Replace it'
  };
}
