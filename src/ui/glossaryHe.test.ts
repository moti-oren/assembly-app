import { describe, expect, it } from 'vitest';
import { GLOSSARY } from './glossary';
import { GLOSSARY_HE } from './glossaryHe';

describe('GLOSSARY_HE', () => {
  const ids = GLOSSARY.map((each) => each.id);

  it('has a term for every id of the glossary', () => {
    expect(ids.filter((id) => !(id in GLOSSARY_HE))).toEqual([]);
  });

  it('has no id the glossary does not', () => {
    expect(Object.keys(GLOSSARY_HE).filter((id) => !ids.includes(id))).toEqual([]);
  });

  it('explains every term in Hebrew', () => {
    for (const [id, each] of Object.entries(GLOSSARY_HE)) {
      expect(each.text.trim(), id).not.toBe('');
      expect(each.text, id).toMatch(/[א-ת]/);
    }
  });

  it('keeps 39 terms in English and gives 91 a Hebrew word', () => {
    const all = Object.values(GLOSSARY_HE);
    expect(all.filter((each) => each.he === null)).toHaveLength(39);
    expect(all.filter((each) => each.he !== null)).toHaveLength(91);
  });
});
