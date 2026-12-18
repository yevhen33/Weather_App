import { detectLanguage, plural } from './languages';

describe('detectLanguage', () => {
  it.each([
    ['ru', 'ru'],
    ['ru-RU', 'ru'],
    ['ru-UA', 'ru'],
    ['RU_ru', 'ru'],
    ['en-US', 'en'],
    ['uk-UA', 'uk'],
    ['uk', 'uk'],
    ['de', 'en'],
    ['', 'en'],
    [undefined, 'en']
  ])('%s → %s', (locale, expected) => {
    expect(detectLanguage(locale)).toBe(expected);
  });
});

describe('plural', () => {
  const forms = { one: 'день', few: 'дня', other: 'дней' };

  it.each([
    [1, 'день'],
    [2, 'дня'],
    [5, 'дней'],
    [14, 'дней'],
    [21, 'день'],
    [24, 'дня']
  ])('picks the Russian form for %d', (count, expected) => {
    expect(plural('ru-RU', count, forms)).toBe(expected);
  });

  it('falls back to "other" when a form is missing', () => {
    expect(plural('en-US', 1, { other: 'items' })).toBe('items');
  });
});
