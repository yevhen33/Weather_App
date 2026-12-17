import { en, type Messages } from './en';
import { ru } from './ru';
import { LANGUAGES, type Language } from '../languages';

const MESSAGES: Record<Language, Messages> = { en, ru };

/** Dotted paths of every leaf (string, function or array) in a dictionary. */
function leafPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    leafPaths(child, prefix ? `${prefix}.${key}` : key)
  );
}

function leafValues(value: unknown): unknown[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [value];
  return Object.values(value).flatMap(leafValues);
}

describe.each(LANGUAGES)('%s messages', language => {
  const messages = MESSAGES[language];

  // TypeScript already rejects a missing key; this also catches extra keys and
  // anything slipped past the type checker (e.g. through a cast).
  it('has exactly the same keys as English', () => {
    expect(leafPaths(messages).sort()).toEqual(leafPaths(en).sort());
  });

  it('has no empty strings', () => {
    const empty = leafValues(messages).filter(value => value === '');
    expect(empty).toEqual([]);
  });

  it('has all 16 compass points', () => {
    expect(messages.compass).toHaveLength(16);
  });
});
