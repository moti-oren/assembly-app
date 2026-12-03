import { describe, expect, it } from 'vitest';
import { GLOSSARY, GLOSSARY_AREAS } from './glossary';
import { GLOSSARY_HE } from './glossaryHe';
import { isolate } from './hebrewText';
import {
  foldedAfterPress,
  glossaryGroups,
  glossaryTip,
  isSearching,
  openAreas,
  unfoldedFor
} from './glossaryView';
import type { GlossaryAreaId } from './glossaryTypes';
import { ENGLISH } from './messages';
import { he as HEBREW } from './messages/he';

const en = ENGLISH.glossary;
const he = HEBREW.glossary;

function ids(query: string, hebrew: typeof GLOSSARY_HE | null = null): string[] {
  const m = hebrew ? he : en;
  return glossaryGroups(query, m, hebrew).flatMap((each) => each.terms.map((term) => term.id));
}

function entry(id: string) {
  const found = glossaryGroups('', he, GLOSSARY_HE)
    .flatMap((each) => each.terms)
    .find((each) => each.id === id);
  if (!found) throw new Error(id);
  return found;
}

describe('glossaryGroups', () => {
  it('returns everything for an empty query, by area in order', () => {
    const groups = glossaryGroups('', en, null);
    expect(groups.map((each) => each.id)).toEqual(GLOSSARY_AREAS.map((each) => each.id));
    expect(groups.flatMap((each) => each.terms)).toHaveLength(GLOSSARY.length);
    expect(glossaryGroups('   ', en, null)).toEqual(groups);
  });

  it('shows an English term as its own name, with nothing beside it', () => {
    const cpu = glossaryGroups('', en, null)
      .flatMap((each) => each.terms)
      .find((each) => each.id === 'cpu');
    expect(cpu).toEqual({
      id: 'cpu',
      name: 'CPU',
      english: null,
      also: null,
      text: GLOSSARY.find((each) => each.id === 'cpu')?.text
    });
  });

  it('finds a term by its name, in any case', () => {
    expect(ids('STALL')).toContain('stall');
  });

  it('finds a term by one of its forms', () => {
    expect(ids('flushed')).toContain('flush');
  });

  it('finds a term by its text', () => {
    expect(ids('assembly line')).toContain('pipeline');
  });

  it('drops the areas with nothing found', () => {
    const groups = glossaryGroups('barrel shifter', en, null);
    expect(groups.every((each) => each.terms.length > 0)).toBe(true);
    expect(groups.map((each) => each.id)).not.toContain('mos6502');
  });

  it('finds nothing for a query that matches nothing', () => {
    expect(glossaryGroups('zzzqqq', en, null)).toEqual([]);
  });
});

describe('glossaryGroups in Hebrew', () => {
  it('returns every term by area, with the Hebrew names of the areas', () => {
    const groups = glossaryGroups('', he, GLOSSARY_HE);
    expect(groups.map((each) => each.name)).toEqual(Object.values(he.areas));
    expect(groups.flatMap((each) => each.terms)).toHaveLength(GLOSSARY.length);
  });

  it('finds a term by its Hebrew word', () => {
    expect(ids('אוגר', GLOSSARY_HE)).toContain('register');
  });

  it('finds a term by its English term', () => {
    expect(ids('pipeline', GLOSSARY_HE)).toContain('pipeline');
  });

  it('finds a term by another name', () => {
    expect(ids('רגיסטר', GLOSSARY_HE)).toContain('register');
  });

  it('finds a term by a word of its Hebrew text', () => {
    expect(ids('קו ייצור', GLOSSARY_HE)).toContain('pipeline');
  });

  it('does not search the English text', () => {
    expect(ids('assembly line', GLOSSARY_HE)).not.toContain('pipeline');
  });

  it('shows a translated term with its English term beside it and its other names', () => {
    expect(entry('register')).toMatchObject({
      name: 'אוגר',
      english: 'register',
      also: 'נקרא גם: רגיסטר'
    });
    expect(entry('cpu')).toMatchObject({ name: 'מעבד', english: 'CPU', also: null });
  });

  it('shows a term that stays English as its own name, with the Hebrew as a line', () => {
    expect(entry('opcode')).toMatchObject({
      name: 'opcode',
      english: null,
      also: 'בעברית: קוד הפעולה'
    });
    expect(entry('mnemonic')).toMatchObject({ name: 'mnemonic', english: null, also: null });
  });
});

describe('glossaryTip', () => {
  it('is the English text in English', () => {
    expect(glossaryTip('stall', null)).toBe(GLOSSARY.find((each) => each.id === 'stall')?.text);
  });

  it('leads a translated term with its English name', () => {
    expect(glossaryTip('branch', GLOSSARY_HE)).toBe(isolate(`branch: ${GLOSSARY_HE.branch.text}`));
  });

  it('leads a term that stays English with its Hebrew name, or has the text alone', () => {
    const withAlso = GLOSSARY_HE.stall;
    expect(withAlso.he).toBeNull();
    expect(glossaryTip('stall', GLOSSARY_HE)).toBe(isolate(`${withAlso.also}: ${withAlso.text}`));
    const bare = Object.entries(GLOSSARY_HE).find(([, each]) => each.he === null && !each.also);
    if (bare) expect(glossaryTip(bare[0], GLOSSARY_HE)).toBe(isolate(bare[1].text));
  });

  it('is undefined for an id that is not a term', () => {
    expect(glossaryTip('nope', GLOSSARY_HE)).toBeUndefined();
    expect(glossaryTip('nope', null)).toBeUndefined();
  });
});

describe('openAreas', () => {
  const groups = glossaryGroups('', en, null);
  const folded = new Set<GlossaryAreaId>(['general', 'rv32']);

  it('lists every area but the folded ones when nothing is searched', () => {
    const open = openAreas(groups, '', folded);
    expect(open.has('general')).toBe(false);
    expect(open.has('rv32')).toBe(false);
    expect(open.has('x86')).toBe(true);
  });

  it('opens a folded area that has a match while a query is typed', () => {
    const found = glossaryGroups('pipeline', en, null);
    expect(openAreas(found, 'pipeline', new Set(found.map((each) => each.id)))).toEqual(
      new Set(found.map((each) => each.id))
    );
  });

  it('folds again once the query is cleared', () => {
    expect(openAreas(groups, '  ', folded).has('general')).toBe(false);
  });
});

describe('isSearching', () => {
  it('is false for an empty or blank query', () => {
    expect(isSearching('')).toBe(false);
    expect(isSearching('  ')).toBe(false);
    expect(isSearching('a')).toBe(true);
  });
});

describe('foldedAfterPress', () => {
  const folded = new Set<GlossaryAreaId>(['general']);

  it('folds and unfolds an area when nothing is searched', () => {
    expect(foldedAfterPress(folded, 'rv32', '').has('rv32')).toBe(true);
    expect(foldedAfterPress(folded, 'general', ' ').has('general')).toBe(false);
  });

  it('leaves the folds as they were while the search holds a query', () => {
    expect(foldedAfterPress(folded, 'rv32', 'pipe')).toBe(folded);
    expect(foldedAfterPress(folded, 'general', 'pipe')).toBe(folded);
  });
});

describe('unfoldedFor', () => {
  it('opens the area of the term it is opened at', () => {
    const next = unfoldedFor(new Set<GlossaryAreaId>(['general', 'rv32']), 'cpu');
    expect(next.has('general')).toBe(false);
    expect(next.has('rv32')).toBe(true);
  });

  it('leaves the folds alone for no term or a term in an open area', () => {
    const folded = new Set<GlossaryAreaId>(['rv32']);
    expect(unfoldedFor(folded, null)).toBe(folded);
    expect(unfoldedFor(folded, 'cpu')).toBe(folded);
  });
});
