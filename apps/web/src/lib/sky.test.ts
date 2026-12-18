import { skyTime, skyUrl, sunProgress, type SkyTime } from './sky';
import type { WeatherIconKind } from './weatherCode';

const at = (time: string) => `2026-12-15T${time}`;

describe('skyTime', () => {
  it.each<[string, SkyTime]>([
    ['07:10', 'night'],
    ['07:11', 'morning'],
    ['09:20', 'morning'],
    ['09:21', 'day'],
    ['14:39', 'day'],
    ['14:40', 'evening'],
    ['16:34', 'evening'],
    ['16:35', 'night'],
    ['00:00', 'night']
  ])('%s is %s when the sun is up from 07:51 to 15:54', (time, expected) => {
    expect(skyTime(at(time), at('07:51'), at('15:54'), true)).toBe(expected);
  });

  it('has a morning and an evening on a very short day', () => {
    expect(skyTime(at('11:50'), at('11:30'), at('12:30'), true)).toBe('morning');
    expect(skyTime(at('12:10'), at('11:30'), at('12:30'), true)).toBe('evening');
  });

  it('trusts the day flag in polar day and night', () => {
    expect(skyTime(at('02:00'), '', '', true)).toBe('day');
    expect(skyTime(at('12:00'), at('00:00'), at('00:00'), false)).toBe('night');
  });
});

describe('skyUrl', () => {
  const kinds: WeatherIconKind[] = [
    'clear',
    'partly-cloudy',
    'cloudy',
    'fog',
    'drizzle',
    'rain',
    'snow',
    'thunderstorm'
  ];

  const files = Object.keys(import.meta.glob('/public/sky/*.webp'));

  it('points to a file that exists, for every weather and time', () => {
    for (const kind of kinds) {
      for (const time of ['morning', 'day', 'evening', 'night'] as const) {
        for (const crop of ['wide', 'tall'] as const) {
          const url = skyUrl(kind, time, crop);
          expect(files).toContain(`/public${url}`);
        }
      }
    }
  });
});

describe('sunProgress', () => {
  it('goes from sunrise to sunset and stays there', () => {
    expect(sunProgress(at('05:00'), at('08:00'), at('16:00'))).toBe(0);
    expect(sunProgress(at('12:00'), at('08:00'), at('16:00'))).toBe(0.5);
    expect(sunProgress(at('20:00'), at('08:00'), at('16:00'))).toBe(1);
    expect(sunProgress(at('12:00'), '', '')).toBeNull();
  });
});
