import type { ReactElement } from 'react';
import { changeLanguage, useT } from '../../i18n';
import { reportError } from '../../lib/monitoring';
import { LANGUAGES } from '../../i18n/languages';
import { useLanguageStore } from '../../store/languageStore';
import './LanguageSwitcher.scss';

/** EN / RU toggle. Each option is labelled in its own language, so it's findable in either. */
export function LanguageSwitcher(): ReactElement {
  const t = useT();
  const language = useLanguageStore(state => state.language);

  return (
    <div className="language-switcher" role="group" aria-label={t.language.groupLabel}>
      {LANGUAGES.map(option => (
        <button
          key={option}
          type="button"
          lang={option}
          className="language-switcher__option"
          aria-pressed={language === option}
          aria-label={t.language.names[option]}
          title={t.language.names[option]}
          onClick={() => {
            // Offline with an uncached chunk the switch can fail; the UI keeps its language.
            changeLanguage(option).catch((error: unknown) =>
              reportError('Failed to load language', error, { language: option })
            );
          }}>
          {t.language.short[option]}
        </button>
      ))}
    </div>
  );
}
