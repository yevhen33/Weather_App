import type * as I18n from '.';
import type * as LanguageStore from '../store/languageStore';
import type * as RuMessages from './messages/ru';

// The test setup preloads Russian; a fresh module graph is needed to have a slow chunk.
async function freshModulesWithSlowRussian() {
  let releaseRussian = (): void => {};
  const russianLoaded = new Promise<void>(resolve => {
    releaseRussian = resolve;
  });
  vi.resetModules();
  vi.doMock('./messages/ru', async () => {
    await russianLoaded;
    return vi.importActual<typeof RuMessages>('./messages/ru');
  });
  const i18n = await vi.importActual<typeof I18n>('.');
  const { useLanguageStore } =
    await vi.importActual<typeof LanguageStore>('../store/languageStore');
  return { i18n, useLanguageStore, releaseRussian };
}

afterEach(() => {
  vi.doUnmock('./messages/ru');
  vi.resetModules();
});

describe('changeLanguage', () => {
  it('keeps the last pick when an earlier dictionary arrives after it', async () => {
    const { i18n, useLanguageStore, releaseRussian } = await freshModulesWithSlowRussian();
    useLanguageStore.getState().setLanguage('en');

    const toRussian = i18n.changeLanguage('ru');
    await i18n.changeLanguage('en');
    releaseRussian();
    await toRussian;

    expect(useLanguageStore.getState().language).toBe('en');
  });

  it('switches once the dictionary is loaded', async () => {
    const { i18n, useLanguageStore, releaseRussian } = await freshModulesWithSlowRussian();
    useLanguageStore.getState().setLanguage('en');

    const toRussian = i18n.changeLanguage('ru');
    expect(useLanguageStore.getState().language).toBe('en');
    releaseRussian();
    await toRussian;

    expect(useLanguageStore.getState().language).toBe('ru');
    expect(i18n.messagesFor('ru')).not.toBe(i18n.messagesFor('en'));
  });
});
