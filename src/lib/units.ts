import type { PrecipitationUnit, TemperatureUnit, Units, WindSpeedUnit } from '../store/unitsStore';
import { formatNumber } from './format';

export const TEMPERATURE_LABELS: Record<
  TemperatureUnit,
  { symbol: string; name: 'Celsius' | 'Fahrenheit' }
> = {
  celsius: { symbol: 'C', name: 'Celsius' },
  fahrenheit: { symbol: 'F', name: 'Fahrenheit' }
};

export const WIND_SPEED_LABELS: Record<WindSpeedUnit, string> = {
  ms: 'm/s',
  kmh: 'km/h',
  mph: 'mph'
};

export const PRECIPITATION_LABELS: Record<PrecipitationUnit, string> = {
  mm: 'mm',
  inch: 'in'
};

const MISSING = '—';

export function formatWindSpeed(value: number | null, units: Units): string {
  if (value === null) return MISSING;
  return `${formatNumber(value)} ${WIND_SPEED_LABELS[units.windSpeed]}`;
}

export function formatPrecipitation(value: number | null, units: Units): string {
  if (value === null) return MISSING;
  // Inches need more precision: 0.04 in would otherwise show as "0".
  const digits = units.precipitation === 'inch' ? 2 : 1;
  return `${formatNumber(value, digits)} ${PRECIPITATION_LABELS[units.precipitation]}`;
}
