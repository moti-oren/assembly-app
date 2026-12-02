/**
 * The parts of a page whose context menu (`contextMenu.ts`) offers some of its palette's
 * commands: the page as a whole, and its program, history, flags, memory, stack and machine code
 * panels.
 */
export type MenuArea = 'page' | 'program' | 'history' | 'flags' | 'memory' | 'stack' | 'encoding';

/** One entry in the command palette. */
export interface PaletteCommand {
  group: string;
  label: string;
  disabled?: boolean;
  /** The command's keyboard shortcut, one keycap per entry, when it has one. */
  keys?: string[];
  /**
   * What the command does to the page beyond its own state. Either way it runs once the palette
   * has closed, since an open palette locks page scrolling and then hands focus back, which cuts
   * short what the command `says`. `focus` also stops that hand-back, which would undo the
   * command's work.
   */
  moves?: 'focus' | 'scroll' | 'says';
  /** Other words someone might search for it by: `dark mode` for the theme. */
  keywords?: string;
  /** One of a set of choices, and the one in force: shown with a mark, not greyed out. */
  current?: boolean;
  /** The context menus that offer it too, beside the palette. */
  menus?: readonly MenuArea[];
  run: () => void;
}

const SMALL_WORDS = /\b(the|a|an|to|of|on|in|for)\b/gi;

/**
 * What a search in the palette is matched against: the group, the label, the label without its
 * small words (so `show stack` finds "Show the stack") and the keywords.
 */
export function searchText({ group, label, keywords }: PaletteCommand): string {
  const plain = label.replace(SMALL_WORDS, ' ').replace(/\s+/g, ' ').trim();
  return [group, label, plain, keywords ?? ''].join(' ');
}
