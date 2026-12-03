import { computed, ref, shallowRef, watch } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { loadHebrew, type HebrewBundle } from './hebrewBundle';
import { languageFromSearch, type Language } from './language';
import { ENGLISH } from './messages';

const HEEBO_URL =
  'https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;600;700&display=swap';

/** Hebrew letters come from Heebo, asked for the first time a visitor reads Hebrew and never for English. */
function loadHebrewFont(): void {
  if (document.head.querySelector('link[data-font="heebo"]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = HEEBO_URL;
  link.dataset.font = 'heebo';
  document.head.append(link);
}

/**
 * The language of the interface and its messages.
 *
 * It is hidden until the whole interface is translated: it is set by `?lang=he` in the address (or
 * by the development command of the palette), remembered nowhere and has no row in the settings, so
 * there is no key in `storageKeys.ts`. The page keeps its direction; only a part that is translated
 * lays itself out right to left.
 *
 * English is always at hand; Hebrew is fetched the first time it is asked for. Until it has
 * arrived everything reads English, and `isHebrew` is true only once Hebrew is on show, so no part
 * is laid out right to left with English text in it. A failed fetch leaves English, and the
 * language asked for goes back to it.
 */
export const useLanguage = createGlobalState(() => {
  /** The language asked for; `isHebrew` says whether it is on show. */
  const language = ref<Language>(languageFromSearch(globalThis.location?.search ?? '') ?? 'en');
  const hebrew = shallowRef<HebrewBundle | null>(null);
  let loading: Promise<void> | null = null;

  /** What is on show in Hebrew: null while English is, or Hebrew has not arrived. */
  const shown = computed(() => (language.value === 'he' ? hebrew.value : null));
  const isHebrew = computed(() => shown.value !== null);
  const messages = computed(() => shown.value?.messages ?? ENGLISH);
  /** The Hebrew of the glossary's terms; null while English is on show. */
  const glossaryHe = computed(() => shown.value?.glossary ?? null);

  function fetchHebrew(): void {
    if (hebrew.value || loading) return;
    loading = loadHebrew()
      .then((bundle) => {
        hebrew.value = bundle;
      })
      .catch(() => {
        if (language.value === 'he') language.value = 'en';
      })
      .finally(() => {
        loading = null;
      });
  }

  watch(
    language,
    (now) => {
      if (now !== 'he') return;
      loadHebrewFont();
      fetchHebrew();
    },
    { immediate: true }
  );
  watch(
    isHebrew,
    (shown) => {
      document.documentElement.lang = shown ? 'he' : 'en';
    },
    { immediate: true }
  );

  function setLanguage(next: Language): void {
    language.value = next;
  }

  return { language, messages, glossaryHe, isHebrew, setLanguage };
});
