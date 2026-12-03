import { computed, ref, watch } from 'vue';
import { createGlobalState } from '@vueuse/core';
import { languageFromSearch, type Language } from './language';
import { MESSAGES } from './messages';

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
 */
export const useLanguage = createGlobalState(() => {
  const language = ref<Language>(languageFromSearch(globalThis.location?.search ?? '') ?? 'en');
  const messages = computed(() => MESSAGES[language.value]);
  const isHebrew = computed(() => language.value === 'he');

  watch(
    language,
    (now) => {
      document.documentElement.lang = now;
      if (now === 'he') loadHebrewFont();
    },
    { immediate: true }
  );

  function setLanguage(next: Language): void {
    language.value = next;
  }

  return { language, messages, isHebrew, setLanguage };
});
