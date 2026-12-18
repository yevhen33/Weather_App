export const LANGUAGES = ['en', 'uk', 'ru'] as const;

export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

export function isLanguage(value: unknown): value is Language {
  return LANGUAGES.some(language => language === value);
}

/** The browser's language when the app has it, English for everyone else. */
export function detectLanguage(browserLocale: string | undefined): Language {
  const primary = browserLocale?.toLowerCase().split(/[-_]/)[0];
  return isLanguage(primary) ? primary : DEFAULT_LANGUAGE;
}

/** Picks the plural form for `count` by the locale's CLDR rules. */
export function plural(
  locale: string,
  count: number,
  forms: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
): string {
  return forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
}
