import type { DailyForecast, HourlyForecast } from '../api/types';
import { en, type Messages } from '../i18n/messages/en';
import { isWetHour, kindOf, precipitationKind, type PrecipitationKind } from './precipitation';
import { describeWeatherCode } from './weatherCode';

export const DAY_PARTS = ['night', 'morning', 'afternoon', 'evening'] as const;
export type DayPart = (typeof DAY_PARTS)[number];

export interface WetParts {
  kind: PrecipitationKind;
  parts: DayPart[];
}

function partOf(hour: HourlyForecast): DayPart {
  const index = Math.floor(Number(hour.time.slice(11, 13)) / 6);
  return DAY_PARTS[index] ?? 'night';
}

/** The parts of a day with likely rain or snow, or null for a dry day. */
export function wetParts(hours: HourlyForecast[]): WetParts | null {
  const wet = hours.filter(isWetHour);
  if (wet.length === 0) return null;
  const parts = new Set(wet.map(partOf));
  return { kind: kindOf(wet), parts: DAY_PARTS.filter(part => parts.has(part)) };
}

/** "Rain in the morning and in the afternoon, dry by the evening" */
export function describeDay(day: DailyForecast, hours: HourlyForecast[], t: Messages = en): string {
  const wet = wetParts(hours);
  if (!wet) {
    const { label } = describeWeatherCode(day.weatherCode, t);
    // The day's code can be for a light rain that is possible but not likely.
    return day.weatherCode === null || precipitationKind(day.weatherCode)
      ? label
      : t.daily.dry(label);
  }
  const kind = t.outlook.kinds[wet.kind];
  if (wet.parts.length === DAY_PARTS.length) return t.daily.wetAllDay(kind);
  const text = t.daily.wet(kind, ...wet.parts.map(part => t.daily.parts[part]));
  return wet.parts.at(-1) === 'afternoon' ? t.daily.dryByEvening(text) : text;
}
