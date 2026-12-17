import { useEffect } from 'react';
import { useLanguage } from '../i18n';

/** Keeps <html lang> in step with the UI language, for screen readers, hyphenation and fonts. */
export function useApplyLanguage(): void {
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
