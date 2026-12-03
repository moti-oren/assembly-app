import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

const isHebrew = ref(false);
const messages = ref({ marker: 'translated' });
vi.mock('./useLanguage', () => ({ useLanguage: () => ({ isHebrew, messages }) }));

describe('useLanguageAttrs', () => {
  it('adds nothing in English', async () => {
    isHebrew.value = false;
    const { useLanguageAttrs } = await import('./useLanguageAttrs');
    const { rtl, ltr, auto } = useLanguageAttrs();
    expect([rtl.value, ltr.value, auto.value]).toEqual([{}, {}, {}]);
  });

  it('gives Hebrew its direction, and English inside it its own', async () => {
    isHebrew.value = true;
    const { useLanguageAttrs } = await import('./useLanguageAttrs');
    const { rtl, ltr, auto } = useLanguageAttrs();
    expect(rtl.value).toEqual({ dir: 'rtl', lang: 'he' });
    expect(ltr.value).toEqual({ dir: 'ltr', lang: 'en' });
    expect(auto.value).toEqual({ dir: 'auto' });
  });
});

describe('useTranslatedParts', () => {
  it('adds no attributes in English, translated or not', async () => {
    isHebrew.value = false;
    const { useTranslatedParts } = await import('./useLanguageAttrs');
    const parts = useTranslatedParts(true);
    expect([parts.attrs.value, parts.rows.value]).toEqual([{}, {}]);
  });

  it('takes the page language and its words for a translated caller', async () => {
    isHebrew.value = true;
    const { useTranslatedParts } = await import('./useLanguageAttrs');
    const parts = useTranslatedParts(true);
    expect(parts.attrs.value).toEqual({ dir: 'rtl', lang: 'he' });
    expect(parts.messages.value).toBe(messages.value);
    expect(parts.rows.value).toEqual({ dir: 'ltr' });
  });

  it('keeps English and its own words for one that is not, whatever the page speaks', async () => {
    isHebrew.value = true;
    const { useTranslatedParts } = await import('./useLanguageAttrs');
    const { ENGLISH } = await import('./messages');
    const flag = ref<boolean | undefined>(undefined);
    const parts = useTranslatedParts(() => flag.value);
    expect(parts.attrs.value).toEqual({});
    expect(parts.rows.value).toEqual({});
    expect(parts.messages.value).toBe(ENGLISH);
    flag.value = true;
    expect(parts.messages.value).toBe(messages.value);
  });
});
