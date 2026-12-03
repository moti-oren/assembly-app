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
