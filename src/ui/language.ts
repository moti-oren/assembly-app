export type Language = 'en' | 'he';

/** The language a `?lang=` parameter asks for; anything but `en` and `he` asks for none. */
export function languageFromSearch(search: string): Language | null {
  const value = new URLSearchParams(search).get('lang');
  return value === 'en' || value === 'he' ? value : null;
}
