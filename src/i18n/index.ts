import { useLanguageStore } from '../store/languageStore';
import { en, type Messages } from './messages/en';
import type { Language } from './languages';

export type { Messages } from './messages/en';
export type { Language } from './languages';

// English ships in the main bundle; other dictionaries are separate chunks, so the default
// visitor doesn't download them.
const loaded: Partial<Record<Language, Messages>> = { en };

const loaders: Record<Exclude<Language, 'en'>, () => Promise<Messages>> = {
  ru: () => import('./messages/ru').then(module => module.ru)
};

/** Fetches a language's dictionary once; resolves immediately when it's already here. */
export async function loadMessages(language: Language): Promise<void> {
  if (loaded[language]) return;
  if (language === 'en') return;
  loaded[language] = await loaders[language]();
}

/**
 * The dictionary for `language`. Callers make sure it is loaded first (main.tsx before the first
 * render, changeLanguage before a switch); English stands in otherwise.
 */
export function messagesFor(language: Language): Messages {
  return loaded[language] ?? en;
}

// The language the user picked last; an earlier pick whose dictionary arrives later must not win.
let latestRequest: Language | undefined;

/** Loads the dictionary, then switches the UI, so there is never a half-translated frame. */
export async function changeLanguage(language: Language): Promise<void> {
  latestRequest = language;
  await loadMessages(language);
  if (latestRequest !== language) return;
  useLanguageStore.getState().setLanguage(language);
}

export function useLanguage(): Language {
  return useLanguageStore(state => state.language);
}

/** The UI strings for the selected language; components re-render when it changes. */
export function useT(): Messages {
  return messagesFor(useLanguage());
}
