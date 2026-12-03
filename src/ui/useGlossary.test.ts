import { beforeEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { useGlossary } from './useGlossary';

describe('useGlossary', () => {
  beforeEach(() => {
    const glossary = useGlossary();
    glossary.open.value = false;
    glossary.termId.value = null;
  });

  it('turns wanted on at the first open and keeps it after a close', async () => {
    const glossary = useGlossary();
    glossary.open.value = true;
    await nextTick();
    expect(glossary.wanted.value).toBe(true);
    glossary.open.value = false;
    await nextTick();
    expect(glossary.wanted.value).toBe(true);
  });

  it('opens at a term', () => {
    const glossary = useGlossary();
    glossary.openAt('stall');
    expect(glossary.termId.value).toBe('stall');
    expect(glossary.open.value).toBe(true);
  });

  it('ignores an id it does not know', () => {
    const glossary = useGlossary();
    glossary.openAt('nothing');
    expect(glossary.termId.value).toBeNull();
    expect(glossary.open.value).toBe(false);
  });

  it('opens at the top once a term was opened', () => {
    const glossary = useGlossary();
    glossary.openAt('stall');
    glossary.open.value = false;
    glossary.openTop();
    expect(glossary.termId.value).toBeNull();
    expect(glossary.open.value).toBe(true);
  });
});
