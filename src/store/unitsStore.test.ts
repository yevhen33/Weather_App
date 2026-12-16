import {
  defaultUnitsForLocale,
  sanitizeUnits,
  UNITS_STORAGE_KEY,
  useUnitsStore
} from './unitsStore';
import { METRIC_UNITS } from '../api/openMeteo';

describe('defaultUnitsForLocale', () => {
  it.each([
    ['en-US', { temperature: 'fahrenheit', windSpeed: 'mph', precipitation: 'inch' }],
    ['en-GB', { temperature: 'celsius', windSpeed: 'mph', precipitation: 'mm' }],
    ['uk-UA', { temperature: 'celsius', windSpeed: 'ms', precipitation: 'mm' }],
    ['uk', { temperature: 'celsius', windSpeed: 'ms', precipitation: 'mm' }],
    ['de-DE', { temperature: 'celsius', windSpeed: 'kmh', precipitation: 'mm' }],
    ['fr', { temperature: 'celsius', windSpeed: 'kmh', precipitation: 'mm' }],
    // "en" alone maximises to en-Latn-US.
    ['en', { temperature: 'fahrenheit', windSpeed: 'mph', precipitation: 'inch' }],
    ['not a locale!', { temperature: 'celsius', windSpeed: 'kmh', precipitation: 'mm' }]
  ])('%s', (locale, expected) => {
    expect(defaultUnitsForLocale(locale)).toEqual(expected);
  });
});

describe('sanitizeUnits', () => {
  it('keeps valid values and replaces invalid or missing ones with the fallback', () => {
    expect(
      sanitizeUnits({ temperature: 'kelvin', windSpeed: 'kmh', extra: 1 }, METRIC_UNITS)
    ).toEqual({ temperature: 'celsius', windSpeed: 'kmh', precipitation: 'mm' });
    expect(sanitizeUnits(null, METRIC_UNITS)).toEqual(METRIC_UNITS);
    expect(sanitizeUnits('garbage', METRIC_UNITS)).toEqual(METRIC_UNITS);
  });
});

describe('useUnitsStore', () => {
  it('persists the choice', () => {
    useUnitsStore.getState().setUnits({ temperature: 'fahrenheit' });
    const saved = JSON.parse(localStorage.getItem(UNITS_STORAGE_KEY) ?? '{}');
    expect(saved.state).toEqual({
      temperature: 'fahrenheit',
      windSpeed: 'ms',
      precipitation: 'mm'
    });
  });

  it('ignores corrupted stored values on rehydrate', async () => {
    localStorage.setItem(
      UNITS_STORAGE_KEY,
      JSON.stringify({ state: { temperature: 'kelvin', windSpeed: 'kmh' }, version: 0 })
    );
    await useUnitsStore.persist.rehydrate();
    const { temperature, windSpeed, precipitation } = useUnitsStore.getState();
    expect({ temperature, windSpeed, precipitation }).toEqual({
      temperature: 'celsius',
      windSpeed: 'kmh',
      precipitation: 'mm'
    });
  });
});
