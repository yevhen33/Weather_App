import { LANGUAGE_STORAGE_KEY, useLanguageStore } from './languageStore';

describe('useLanguageStore', () => {
  it('persists the chosen language', () => {
    useLanguageStore.getState().setLanguage('ru');
    const stored = JSON.parse(localStorage.getItem(LANGUAGE_STORAGE_KEY) ?? 'null');
    expect(stored.state).toEqual({ language: 'ru' });
  });

  it('restores a stored language', async () => {
    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      JSON.stringify({ state: { language: 'ru' }, version: 0 })
    );
    await useLanguageStore.persist.rehydrate();
    expect(useLanguageStore.getState().language).toBe('ru');
  });

  it('ignores an unsupported stored language', async () => {
    localStorage.setItem(
      LANGUAGE_STORAGE_KEY,
      JSON.stringify({ state: { language: 'xx' }, version: 0 })
    );
    await useLanguageStore.persist.rehydrate();
    expect(useLanguageStore.getState().language).toBe('en');
  });
});
