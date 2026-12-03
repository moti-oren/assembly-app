import type { GlossaryHeTerm } from './glossaryTypes';
import type { Messages } from './messages';

/** Everything the interface has in Hebrew, which only a visitor who reads Hebrew downloads. */
export interface HebrewBundle {
  messages: Messages;
  glossary: Readonly<Record<string, GlossaryHeTerm>>;
}

/** Fetches the Hebrew messages and the Hebrew glossary table, as a chunk of their own. */
export async function loadHebrew(): Promise<HebrewBundle> {
  const [{ he }, { GLOSSARY_HE }] = await Promise.all([
    import('./messages/he'),
    import('./glossaryHe')
  ]);
  return { messages: he, glossary: GLOSSARY_HE };
}
