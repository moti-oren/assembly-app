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

/** The Hebrew bundle as a promise the test settles itself: when it arrives is the test's to say. */
function stubBundle() {
  const bundle = {
    messages: { glossary: { title: 'מילון מונחים' } },
    glossary: { alu: { he: 'יחידה', text: 'x' } }
  };
  let settle: { ok: () => void; fail: () => void } = { ok: () => {}, fail: () => {} };
  const loadHebrew = vi.fn(
    () =>
      new Promise((resolve, reject) => {
        settle = { ok: () => resolve(bundle), fail: () => reject(new Error('offline')) };
      })
  );
  vi.doMock('./hebrewBundle', () => ({ loadHebrew }));
  return { loadHebrew, bundle, settle: () => settle };
}

async function load() {
  vi.resetModules();
  const { useLanguage } = await import('./useLanguage');
  return useLanguage();
}

/** Lets the promise's `then` run, and the watchers after it. */
async function arrive() {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await nextTick();
}

describe('useLanguage', () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => {
    vi.doUnmock('./hebrewBundle');
    vi.unstubAllGlobals();
  });

  it('is English by default, loads no Hebrew and never asks for the Hebrew font', async () => {
    const page = stubPage('');
    const hebrew = stubBundle();
    const state = await load();
    expect(state.language.value).toBe('en');
    expect(state.isHebrew.value).toBe(false);
    expect(state.glossaryHe.value).toBeNull();
    expect(state.messages.value.glossary.title).not.toBe('מילון מונחים');
    expect(page.root.lang).toBe('en');
    expect(page.links).toHaveLength(0);
    expect(hebrew.loadHebrew).not.toHaveBeenCalled();
  });

  it('reads English until the Hebrew has arrived, and Hebrew after', async () => {
    const page = stubPage('?lang=he');
    const hebrew = stubBundle();
    const state = await load();
    expect(hebrew.loadHebrew).toHaveBeenCalledTimes(1);
    expect(state.language.value).toBe('he');
    expect(state.isHebrew.value).toBe(false);
    expect(state.glossaryHe.value).toBeNull();
    expect(state.messages.value.glossary.title).not.toBe('מילון מונחים');
    expect(page.root.lang).toBe('en');

    hebrew.settle().ok();
    await arrive();
    expect(state.isHebrew.value).toBe(true);
    expect(state.glossaryHe.value).toBe(hebrew.bundle.glossary);
    expect(state.messages.value.glossary.title).toBe('מילון מונחים');
    expect(page.root.lang).toBe('he');
  });

  it('asks for Hebrew once, however often it is chosen', async () => {
    stubPage('');
    const hebrew = stubBundle();
    const state = await load();
    state.setLanguage('he');
    await nextTick();
    state.setLanguage('en');
    await nextTick();
    state.setLanguage('he');
    await nextTick();
    expect(hebrew.loadHebrew).toHaveBeenCalledTimes(1);
  });

  it('stays English, and says so, when the fetch fails', async () => {
    const page = stubPage('?lang=he');
    const hebrew = stubBundle();
    const state = await load();
    hebrew.settle().fail();
    await arrive();
    expect(state.isHebrew.value).toBe(false);
    expect(state.language.value).toBe('en');
    expect(page.root.lang).toBe('en');
  });

  it('sets the language of the document and never its direction', async () => {
    const page = stubPage('');
    const hebrew = stubBundle();
    const state = await load();
    state.setLanguage('he');
    await nextTick();
    hebrew.settle().ok();
    await arrive();
    expect(page.root.lang).toBe('he');
    expect(page.root.dir).toBe('');
    state.setLanguage('en');
    await nextTick();
    expect(page.root.lang).toBe('en');
    expect(page.root.dir).toBe('');
  });

  it('adds the Heebo link once, only for Hebrew', async () => {
    const page = stubPage('');
    stubBundle();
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
