import type { CurrentWeather, DailyForecast, HourlyForecast } from '../api/types';
import { METRIC_UNITS, toForecast } from '../api/openMeteo';
import { makeForecastResponse } from '../test/fixtures';
import { getAdvice, type Clothing, type Hint } from './advice';
import { describeDay, wetParts } from './daySummary';
import { describeOutlook, precipitationOutlook } from './precipitation';

const TODAY = '2026-12-15';
const forecast = toForecast(makeForecastResponse(14));

/** A day of hours from `start`, dry except for the given hours of the clock. */
function hoursFrom(start: number, wet: Record<number, number> = {}): HourlyForecast[] {
  return Array.from({ length: 24 }, (_, index) => {
    const hour = (start + index) % 24;
    const date = start + index < 24 ? TODAY : '2026-12-16';
    return {
      ...(forecast.hourly[0] as HourlyForecast),
      time: `${date}T${String(hour).padStart(2, '0')}:00`,
      precipitationProbability: hour in wet ? 50 : 49,
      weatherCode: wet[hour] ?? 3
    };
  });
}

function daysWith(probabilities: number[]): DailyForecast[] {
  return probabilities.map((precipitationProbability, index) => ({
    ...(forecast.daily[index] as DailyForecast),
    precipitationProbability
  }));
}

const outlook = (code: number, hours: HourlyForecast[], days = daysWith([0, 0, 0])) =>
  describeOutlook(precipitationOutlook(code, hours, days), TODAY);

describe('precipitation outlook', () => {
  it('says when the current rain or snow ends', () => {
    expect(outlook(61, hoursFrom(12, { 12: 61, 13: 61 }))).toBe('Rain until 14:00');
    expect(outlook(73, hoursFrom(12))).toBe('Snow until 13:00');
    const allDay = Object.fromEntries(Array.from({ length: 24 }, (_, hour) => [hour, 61]));
    expect(outlook(61, hoursFrom(12, allDay))).toBe('Rain for the next 24 hours');
  });

  it('says when the next rain, snow or storm starts', () => {
    expect(outlook(3, hoursFrom(12, { 18: 61 }))).toBe('Rain from 18:00');
    expect(outlook(3, hoursFrom(12, { 6: 71 }))).toBe('Snow from 06:00');
    expect(outlook(3, hoursFrom(12, { 18: 61, 19: 95 }))).toBe('Thunderstorm from 18:00');
  });

  it('names the next wet day, from a 50% chance on', () => {
    const dry = hoursFrom(12);
    // 2026-12-15 is a Tuesday.
    expect(outlook(3, dry, daysWith([90, 0, 49, 50]))).toBe('No rain or snow until Friday');
    expect(outlook(3, dry, daysWith([0, 50]))).toBe('No rain or snow today');
    expect(outlook(3, dry, daysWith([0, 0, 0, 0, 0, 0, 50]))).toBe('No rain or snow until Monday');
    expect(outlook(3, dry, daysWith([0, 0, 0, 0, 0, 0, 0, 50]))).toBe('No rain or snow all week');
    expect(outlook(3, dry)).toBe('No rain or snow all week');
  });
});

describe('day summary', () => {
  const day = { ...(forecast.daily[0] as DailyForecast), weatherCode: 3 };

  it('names the wet parts of the day', () => {
    expect(wetParts(hoursFrom(0))).toBeNull();
    expect(describeDay(day, hoursFrom(0, { 5: 61 }))).toBe('Rain at night');
    expect(describeDay(day, hoursFrom(0, { 6: 61, 17: 61 }))).toBe(
      'Rain in the morning and in the afternoon, dry by the evening'
    );
    expect(describeDay(day, hoursFrom(0, { 2: 73, 12: 73, 18: 73 }))).toBe(
      'Snow at night, in the afternoon and in the evening'
    );
    expect(describeDay(day, hoursFrom(0, { 0: 61, 6: 61, 12: 61, 18: 61 }))).toBe('Rain all day');
  });

  it('never calls a day with a rain code dry', () => {
    expect(describeDay(day, hoursFrom(0))).toBe('Overcast, no precipitation');
    expect(describeDay({ ...day, weatherCode: 61 }, hoursFrom(0))).toBe('Slight rain');
    expect(describeDay({ ...day, weatherCode: null }, hoursFrom(0))).toBe('Unknown');
  });
});

describe('advice', () => {
  const calm: CurrentWeather = {
    ...forecast.current,
    weatherCode: 3,
    isDay: true,
    feelsLike: 10,
    windGusts: 5,
    uvIndex: 1
  };
  const advice = (changes: Partial<CurrentWeather>, hours = hoursFrom(12), units = METRIC_UNITS) =>
    getAdvice({ ...calm, ...changes }, hours, units);

  it.each<[number, Clothing]>([
    [-10.1, 'freezing'],
    [-10, 'cold'],
    [4.9, 'cold'],
    [5, 'cool'],
    [13, 'mild'],
    [20, 'warm'],
    [28, 'hot']
  ])('for %s °C says %s', (feelsLike, clothing) => {
    expect(advice({ feelsLike })?.clothing).toBe(clothing);
  });

  it.each<[Hint, Partial<CurrentWeather>, Record<number, number>]>([
    ['noUmbrella', {}, {}],
    ['umbrella', {}, { 20: 61 }],
    ['umbrella', { weatherCode: 61 }, {}],
    ['umbrella', {}, { 20: 3 }],
    ['snow', {}, { 20: 73 }],
    ['storm', { windGusts: 20 }, { 20: 95 }],
    ['ice', {}, { 20: 66 }],
    ['wind', { windGusts: 15 }, { 20: 61 }],
    ['noUmbrella', { windGusts: 14.9 }, {}],
    ['uv', { uvIndex: 6, weatherCode: 0 }, {}],
    ['sunny', { uvIndex: 5.9, weatherCode: 0 }, {}],
    ['sunnyCold', { feelsLike: 0, weatherCode: 1 }, {}],
    ['noUmbrella', { weatherCode: 0, isDay: false }, {}],
    // Tomorrow's rain doesn't matter today.
    ['noUmbrella', {}, { 3: 61 }]
  ])('hints at %s', (hint, changes, wet) => {
    expect(advice(changes, hoursFrom(12, wet))?.hint).toBe(hint);
  });

  it('looks a few hours ahead late in the evening', () => {
    expect(advice({}, hoursFrom(23, { 4: 61 }))?.hint).toBe('umbrella');
    expect(advice({}, hoursFrom(23, { 5: 61 }))?.hint).toBe('noUmbrella');
  });

  it('works in other units and says nothing without a temperature', () => {
    const imperial = {
      temperature: 'fahrenheit',
      windSpeed: 'mph',
      precipitation: 'inch'
    } as const;
    expect(advice({ feelsLike: 40, windGusts: 34 }, hoursFrom(12), imperial)).toEqual({
      clothing: 'cold',
      hint: 'wind'
    });
    expect(advice({ feelsLike: null, temperature: null })).toBeNull();
    expect(advice({ feelsLike: null, temperature: 21 })?.clothing).toBe('warm');
  });
});
