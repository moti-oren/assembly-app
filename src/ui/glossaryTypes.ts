/** The areas of the glossary, in the order it shows them. */
export type GlossaryAreaId =
  'general' | 'numbers' | 'x86' | 'rv32' | 'mos6502' | 'logic' | 'storage' | 'control';

export interface GlossaryTerm {
  /** Stable, and what a translation keys off. */
  id: string;
  term: string;
  area: GlossaryAreaId;
  text: string;
  /** Whether the term is underlined where it stands in a text; every term is in the glossary. */
  marked: boolean;
  /** A name that matches in its own case only (IF, OR, rd), not any case. */
  exact?: boolean;
  /** Other spellings that count as the same term in a text. */
  forms?: readonly string[];
}

/** What the Hebrew glossary says of one term, keyed by its id. */
export interface GlossaryHeTerm {
  /** The Hebrew word; null for a term that stays English in Hebrew. */
  he: string | null;
  /** Other names, as one string. */
  also?: string;
  text: string;
}
