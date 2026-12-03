import { describe, expect, it } from 'vitest';
import { ENGLISH } from '.';
import { he } from './he';

const MESSAGES = { en: ENGLISH, he };

type Tree = { [key: string]: Tree | string | ((...args: string[]) => string) };

function shape(tree: Tree, path = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'object' ? shape(value, `${path}${key}.`) : [`${path}${key}`]
  );
}

function leaves(tree: Tree): (string | ((...args: string[]) => string))[] {
  return Object.values(tree).flatMap((value) =>
    typeof value === 'object' ? leaves(value) : [value]
  );
}

describe('messages', () => {
  it('has the same keys in Hebrew as in English, deep', () => {
    expect(shape(MESSAGES.he as unknown as Tree).sort()).toEqual(
      shape(MESSAGES.en as unknown as Tree).sort()
    );
  });

  it('is made of non-empty texts and functions that return one', () => {
    for (const language of ['en', 'he'] as const) {
      for (const leaf of leaves(MESSAGES[language] as unknown as Tree)) {
        const text = typeof leaf === 'function' ? leaf('x') : leaf;
        expect(typeof text).toBe('string');
        expect(text.length).toBeGreaterThan(0);
      }
    }
  });

  it('puts the query into a text that takes one', () => {
    expect(MESSAGES.en.glossary.noMatch('zz')).toContain('zz');
    expect(MESSAGES.he.glossary.noMatch('zz')).toContain('zz');
  });
});
