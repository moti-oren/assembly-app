import { describe, expect, it } from 'vitest';
import { languageFromSearch } from './language';

describe('languageFromSearch', () => {
  it('reads Hebrew and English', () => {
    expect(languageFromSearch('?lang=he')).toBe('he');
    expect(languageFromSearch('?lang=en')).toBe('en');
    expect(languageFromSearch('?a=1&lang=he')).toBe('he');
  });

  it('asks for nothing without the parameter', () => {
    expect(languageFromSearch('?a=1')).toBeNull();
    expect(languageFromSearch('')).toBeNull();
  });

  it('refuses any other language', () => {
    expect(languageFromSearch('?lang=fr')).toBeNull();
    expect(languageFromSearch('?lang=')).toBeNull();
    expect(languageFromSearch('?lang=HE')).toBeNull();
  });
});
