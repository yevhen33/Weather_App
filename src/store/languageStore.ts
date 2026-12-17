import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { detectLanguage, isLanguage, type Language } from '../i18n/languages';

export const LANGUAGE_STORAGE_KEY = 'weather-app:language';

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

function browserLocale(): string | undefined {
  return typeof navigator === 'undefined' ? undefined : navigator.language;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    set => ({
      // First visit: follow the browser. After that the stored choice wins.
      language: detectLanguage(browserLocale()),
      setLanguage: language => set({ language })
    }),
    {
      name: LANGUAGE_STORAGE_KEY,
      partialize: state => ({ language: state.language }),
      // A corrupted or no-longer-supported stored value falls back to the detected language.
      merge: (persisted, current) => {
        const stored =
          typeof persisted === 'object' && persisted !== null && 'language' in persisted
            ? persisted.language
            : undefined;
        return isLanguage(stored) ? { ...current, language: stored } : current;
      }
    }
  )
);
