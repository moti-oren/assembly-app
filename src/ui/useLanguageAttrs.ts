import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { englishAttrs, hebrewAttrs } from './hebrewText';
import { ENGLISH } from './messages';
import { useLanguage } from './useLanguage';

/**
 * The attributes a translated part puts on what it lays out: `rtl` on a control or a block that
 * reads Hebrew, `ltr` on what stays English inside it (code, a name, a key), and `auto` on text
 * that is the user's or the core's own. All of them are empty in English, so nothing changes there.
 */
export function useLanguageAttrs() {
  const { isHebrew } = useLanguage();
  return {
    rtl: computed(() => hebrewAttrs(isHebrew.value)),
    ltr: computed(() => englishAttrs(isHebrew.value)),
    auto: computed<{ dir?: 'auto' }>(() => (isHebrew.value ? { dir: 'auto' } : {})),
    /** Only the language, for a control whose spoken name is Hebrew inside a block that stays left to right. */
    named: computed<{ lang?: 'he' }>(() => (isHebrew.value ? { lang: 'he' } : {}))
  };
}

/**
 * For a part that callers not yet translated also use: with `translated` it takes the page's
 * language (`attrs` for a portal's content, `messages` for its words); without it, nothing is
 * added and the words are the English ones.
 */
export function useTranslatedParts(translated: MaybeRefOrGetter<boolean | undefined>) {
  const { messages, isHebrew } = useLanguage();
  const { rtl } = useLanguageAttrs();
  return {
    attrs: computed(() => (toValue(translated) ? rtl.value : {})),
    /** For a block of rows laid out as the bar's are, left to right, whose controls read Hebrew. */
    rows: computed<{ dir?: 'ltr' }>(() =>
      toValue(translated) && isHebrew.value ? { dir: 'ltr' } : {}
    ),
    messages: computed(() => (toValue(translated) ? messages.value : ENGLISH))
  };
}
