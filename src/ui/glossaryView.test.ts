import { describe, expect, it } from 'vitest';
import { GLOSSARY, GLOSSARY_AREAS } from './glossary';
import { glossaryGroups } from './glossaryView';

describe('glossaryGroups', () => {
  it('returns everything for an empty query, by area in order', () => {
    const groups = glossaryGroups('');
    expect(groups.map((each) => each.id)).toEqual(GLOSSARY_AREAS.map((each) => each.id));
    expect(groups.flatMap((each) => each.terms)).toHaveLength(GLOSSARY.length);
    expect(glossaryGroups('   ')).toEqual(groups);
  });

  it('finds a term by its name, in any case', () => {
    const found = glossaryGroups('STALL').flatMap((each) => each.terms.map((term) => term.id));
    expect(found).toContain('stall');
  });

  it('finds a term by one of its forms', () => {
    const found = glossaryGroups('flushed').flatMap((each) => each.terms.map((term) => term.id));
    expect(found).toContain('flush');
  });

  it('finds a term by its text', () => {
    const found = glossaryGroups('assembly line').flatMap((each) =>
      each.terms.map((term) => term.id)
    );
    expect(found).toContain('pipeline');
  });

  it('drops the areas with nothing found', () => {
    const groups = glossaryGroups('barrel shifter');
    expect(groups.every((each) => each.terms.length > 0)).toBe(true);
    expect(groups.map((each) => each.id)).not.toContain('mos6502');
  });

  it('finds nothing for a query that matches nothing', () => {
    expect(glossaryGroups('zzzqqq')).toEqual([]);
  });
});
