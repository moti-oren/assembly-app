const LRI = '\u2066';
const PDI = '\u2069';

const HEBREW_LETTER = /[\u0590-\u05FF]/;

const WORD = '[A-Za-z0-9]+(?:\\.[0-9]+)*';

/**
 * An isolate already written, a mark's id (`[[id|`, which is read as it stands) or a Latin run:
 * words and numbers joined by a single space, hyphen or slash, never ending on a joiner.
 */
const TOKEN = new RegExp(
  `\\u2066[^\\u2069]*\\u2069|\\[\\[[^\\]|]*\\||${WORD}(?:[ /-]${WORD})*`,
  'g'
);

/**
 * A Hebrew text with every run of Latin words and digits set in its own isolate, so that a word
 * such as `ALU` or `t0` keeps its order and does not pull the punctuation beside it into it, and a
 * phrase such as `branch predictor` or `RISC-V` keeps its own order. A text with no Hebrew letter
 * is left as it is, and so is a piece already isolated.
 */
export function isolate(text: string): string {
  if (!HEBREW_LETTER.test(text)) return text;
  return text.replace(TOKEN, (token) =>
    token.startsWith(LRI) || token.startsWith('[[') ? token : `${LRI}${token}${PDI}`
  );
}

/** A whole piece of code (a register, a row with its operands) isolated with its own punctuation. */
export function code(value: string): string {
  return `${LRI}${value}${PDI}`;
}

/**
 * A text with its isolates taken out, for what is only spoken (an `aria-label`, an
 * `aria-description`, a screen-reader-only text): there they do nothing, and some screen readers
 * and braille displays voice or pause on them.
 */
export function spoken(text: string): string {
  return text.replace(/[\u2066\u2069]/g, '');
}

/** The direction and language a translated part of the page puts on its root; nothing in English. */
export function hebrewAttrs(hebrew: boolean): { dir?: 'rtl'; lang?: 'he' } {
  return hebrew ? { dir: 'rtl', lang: 'he' } : {};
}

/** What marks English left inside a Hebrew part (a code, a name) so that it is read as English; nothing in English. */
export function englishAttrs(hebrew: boolean): { dir?: 'ltr'; lang?: 'en' } {
  return hebrew ? { dir: 'ltr', lang: 'en' } : {};
}

/** A tree of messages with `isolate` applied to every text and to what every function returns. */
export function isolated<T>(tree: T): T {
  if (typeof tree === 'string') return isolate(tree) as T;
  if (typeof tree === 'function') {
    const fn = tree as (...args: unknown[]) => string | Record<string, string>;
    return ((...args: unknown[]) => {
      const made = fn(...args);
      return typeof made === 'string' ? isolate(made) : isolated(made);
    }) as T;
  }
  return Object.fromEntries(
    Object.entries(tree as Record<string, unknown>).map(([key, value]) => [key, isolated(value)])
  ) as T;
}

/**
 * The direction a text reads in: that of its first letter outside an isolate, since the browser's
 * own `dir="auto"` looks into an isolate and would read `cycle: …` as English.
 */
export function textDirection(text: string): 'ltr' | 'rtl' {
  const first = text.replace(/\u2066[^\u2069]*\u2069/g, '').match(/[A-Za-z\u0590-\u05FF]/);
  return first && HEBREW_LETTER.test(first[0]) ? 'rtl' : 'ltr';
}

/** The language a text is read in: Hebrew when it reads right to left, English otherwise. */
export function textLanguage(text: string): 'he' | 'en' {
  return textDirection(text) === 'rtl' ? 'he' : 'en';
}

/** The direction and language of a text that is the UI's in one language and the core's in another: the one it reads in; nothing in English. */
export function textAttrs(
  hebrew: boolean,
  text: string
): { dir?: 'ltr' | 'rtl'; lang?: 'he' | 'en' } {
  return hebrew ? { dir: textDirection(text), lang: textLanguage(text) } : {};
}
