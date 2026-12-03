import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

/** Vitest runs in node here, so the little of the page the composable touches is a stand-in. */
function stubPage(search: string) {
  const links: { rel: string; href: string; dataset: Record<string, string> }[] = [];
  const root = { lang: '', dir: '' };
  vi.stubGlobal('location', { search });
  vi.stubGlobal('document', {
    documentElement: root,
    createElement: () => ({ rel: '', href: '', dataset: {} }),
    head: {
      querySelector: () => links[0] ?? null,
      append: (link: (typeof links)[number]) => links.push(link)
    }
  });
  return { links, root };
}

async function load() {
  vi.resetModules();
  const { useLanguage } = await import('./useLanguage');
  return useLanguage();
}

describe('useLanguage', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it('is English by default and never asks for the Hebrew font', async () => {
    const page = stubPage('');
    const state = await load();
    expect(state.language.value).toBe('en');
    expect(state.isHebrew.value).toBe(false);
    expect(page.root.lang).toBe('en');
    expect(page.links).toHaveLength(0);
  });

  it('starts in Hebrew with ?lang=he', async () => {
    const page = stubPage('?lang=he');
    const state = await load();
    expect(state.isHebrew.value).toBe(true);
    expect(page.root.lang).toBe('he');
    expect(state.messages.value.glossary.title).toBe('מילון מונחים');
  });

  it('sets the language of the document and never its direction', async () => {
    const page = stubPage('');
    const state = await load();
    state.setLanguage('he');
    await nextTick();
    expect(page.root.lang).toBe('he');
    expect(page.root.dir).toBe('');
    state.setLanguage('en');
    await nextTick();
    expect(page.root.lang).toBe('en');
    expect(page.root.dir).toBe('');
  });

  it('adds the Heebo link once, only for Hebrew', async () => {
    const page = stubPage('');
    const state = await load();
    state.setLanguage('he');
    await nextTick();
    state.setLanguage('en');
    await nextTick();
    state.setLanguage('he');
    await nextTick();
    expect(page.links).toHaveLength(1);
    expect(page.links[0].rel).toBe('stylesheet');
    expect(page.links[0].href).toContain('family=Heebo');
  });
});
