import { GLOSSARY, GLOSSARY_AREAS, type GlossaryTerm } from './glossary';

export interface GlossaryGroup {
  id: string;
  name: string;
  terms: readonly GlossaryTerm[];
}

function matches(term: GlossaryTerm, needle: string): boolean {
  return [term.term, ...(term.forms ?? []), term.text].some((each) =>
    each.toLowerCase().includes(needle)
  );
}

/** The terms the query finds, by area in the order of the glossary; an area with none is left out. */
export function glossaryGroups(query: string): GlossaryGroup[] {
  const needle = query.trim().toLowerCase();
  const found = needle ? GLOSSARY.filter((each) => matches(each, needle)) : GLOSSARY;
  return GLOSSARY_AREAS.map(({ id, name }) => ({
    id,
    name,
    terms: found.filter((each) => each.area === id)
  })).filter((group) => group.terms.length > 0);
}
