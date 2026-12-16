import { toForecast } from '../api/openMeteo';
import { makeForecastResponse } from '../test/fixtures';
import { hoursForDate, upcomingHours } from './hourly';

const { hourly } = toForecast(makeForecastResponse(3));

describe('upcomingHours', () => {
  it('starts at the current hour, even mid-hour', () => {
    const hours = upcomingHours(hourly, '2026-12-15T21:45');
    expect(hours).toHaveLength(24);
    expect(hours[0]?.time).toBe('2026-12-15T21:00');
    expect(hours.at(-1)?.time).toBe('2026-12-16T20:00');
  });

  it('returns fewer hours near the end of the range', () => {
    expect(upcomingHours(hourly, '2026-12-17T20:00')).toHaveLength(4);
  });

  it('returns nothing when the current time is past the range', () => {
    expect(upcomingHours(hourly, '2027-01-01T00:00')).toEqual([]);
  });
});

describe('hoursForDate', () => {
  it('returns the 24 hours of a local date', () => {
    const hours = hoursForDate(hourly, '2026-12-16');
    expect(hours).toHaveLength(24);
    expect(hours[0]?.time).toBe('2026-12-16T00:00');
  });
});

describe('toForecast hourly mapping', () => {
  it('maps hourly arrays to entries and treats missing is_day as day', () => {
    const data = makeForecastResponse(1);
    data.hourly.is_day[0] = null;
    data.hourly.temperature_2m[1] = null;
    const [first, second] = toForecast(data).hourly;
    expect(first).toMatchObject({ time: '2026-12-15T00:00', temperature: -5, isDay: true });
    expect(second?.temperature).toBeNull();
  });
});
