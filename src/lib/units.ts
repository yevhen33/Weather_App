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

const METRES_PER_MILE = 1609.344;

/** Visibility follows the distance system implied by the wind unit (mph → miles). */
export function formatVisibility(metres: number | null, units: Units): string {
  if (metres === null) return '—';
  if (units.windSpeed === 'mph') return `${formatNumber(metres / METRES_PER_MILE)} mi`;
  return metres < 1000 ? `${Math.round(metres)} m` : `${formatNumber(metres / 1000)} km`;
}

export function formatPressure(hpa: number | null): string {
  return hpa === null ? '—' : `${Math.round(hpa)} hPa`;
}
