import { describe, expect, it } from 'vitest';
import { GLOSSARY, GLOSSARY_AREAS, termById } from './glossary';

describe('the glossary', () => {
  it('has unique ids', () => {
    expect(new Set(GLOSSARY.map((each) => each.id)).size).toBe(GLOSSARY.length);
  });

  it('has unique terms, whatever their case', () => {
    const terms = GLOSSARY.map((each) => each.term.toLowerCase());
    expect(new Set(terms).size).toBe(terms.length);
  });

  it('names no spelling twice: no form is a term or the form of another', () => {
    const owner = new Map<string, string>();
    for (const each of GLOSSARY) {
      for (const name of [each.term, ...(each.forms ?? [])]) {
        const key = name.toLowerCase();
        expect(owner.has(key) ? `${key} (${owner.get(key)})` : null).toBeNull();
        owner.set(key, each.id);
      }
    }
  });

  it('has terms in every area, and every term in a listed area', () => {
    const areas = GLOSSARY_AREAS.map((each) => each.id);
    for (const area of areas) expect(GLOSSARY.some((each) => each.area === area)).toBe(true);
    for (const each of GLOSSARY) expect(areas).toContain(each.area);
  });

  it('has a text for every term', () => {
    for (const each of GLOSSARY) expect(each.text.trim()).not.toBe('');
  });

  it('marks the terms of the pipeline, and leaves common words unmarked', () => {
    for (const id of ['pipeline', 'stall', 'flush', 'forwarding', 'hazard', 'opcode', 'alu'])
      expect(termById(id)?.marked).toBe(true);
    for (const id of ['memory', 'address']) expect(termById(id)?.marked).toBe(false);
  });

  it('finds a term by its id', () => {
    expect(termById('stall')?.term).toBe('stall');
    expect(termById('nothing')).toBeUndefined();
  });
});
