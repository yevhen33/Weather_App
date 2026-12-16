import type { PollenType } from '../api/types';

/** Visual severity shared by UV, AQI and pollen badges. */
export type Severity = 'good' | 'moderate' | 'poor';

export interface Level {
  label: string;
  severity: Severity;
}

interface Band extends Level {
  /** Upper bound, exclusive. */
  below: number;
}

function classify(value: number, bands: Band[], top: Level): Level {
  const band = bands.find(candidate => value < candidate.below);
  return band ? { label: band.label, severity: band.severity } : top;
}

// WHO UV index categories.
const UV_BANDS: Band[] = [
  { below: 3, label: 'Low', severity: 'good' },
  { below: 6, label: 'Moderate', severity: 'moderate' },
  { below: 8, label: 'High', severity: 'poor' },
  { below: 11, label: 'Very high', severity: 'poor' }
];

export function uvLevel(value: number): Level {
  // UV is reported with decimals; the scale is defined on whole numbers.
  return classify(Math.round(value), UV_BANDS, { label: 'Extreme', severity: 'poor' });
}

// European Air Quality Index bands (EEA).
const EUROPEAN_AQI_BANDS: Band[] = [
  { below: 20, label: 'Good', severity: 'good' },
  { below: 40, label: 'Fair', severity: 'good' },
  { below: 60, label: 'Moderate', severity: 'moderate' },
  { below: 80, label: 'Poor', severity: 'poor' },
  { below: 100, label: 'Very poor', severity: 'poor' }
];

// US EPA AQI categories.
const US_AQI_BANDS: Band[] = [
  { below: 51, label: 'Good', severity: 'good' },
  { below: 101, label: 'Moderate', severity: 'moderate' },
  { below: 151, label: 'Unhealthy for sensitive groups', severity: 'poor' },
  { below: 201, label: 'Unhealthy', severity: 'poor' },
  { below: 301, label: 'Very unhealthy', severity: 'poor' }
];

export type AqiScale = 'european' | 'us';

export function aqiLevel(value: number, scale: AqiScale): Level {
  return scale === 'european'
    ? classify(value, EUROPEAN_AQI_BANDS, { label: 'Extremely poor', severity: 'poor' })
    : classify(value, US_AQI_BANDS, { label: 'Hazardous', severity: 'poor' });
}

// Approximate allergy thresholds in grains/m³; tree pollen needs far higher counts than weeds or grass.
const POLLEN_THRESHOLDS: Record<PollenType, { low: number; high: number }> = {
  alder: { low: 10, high: 100 },
  birch: { low: 10, high: 100 },
  olive: { low: 10, high: 100 },
  grass: { low: 5, high: 50 },
  mugwort: { low: 5, high: 50 },
  ragweed: { low: 5, high: 50 }
};

export function pollenLevel(type: PollenType, value: number): Level {
  const { low, high } = POLLEN_THRESHOLDS[type];
  return classify(
    value,
    [
      { below: low, label: 'Low', severity: 'good' },
      { below: high, label: 'Moderate', severity: 'moderate' }
    ],
    { label: 'High', severity: 'poor' }
  );
}

export const POLLEN_LABELS: Record<PollenType, string> = {
  alder: 'Alder',
  birch: 'Birch',
  olive: 'Olive',
  grass: 'Grass',
  mugwort: 'Mugwort',
  ragweed: 'Ragweed'
};

/** Below this change over 3 hours (hPa) pressure counts as steady. */
const STEADY_PRESSURE_DELTA = 1;

export function describePressureTrend(trend: number | null): string | null {
  if (trend === null) return null;
  if (Math.abs(trend) < STEADY_PRESSURE_DELTA) return 'steady';
  return trend > 0 ? 'rising' : 'falling';
}

/** "8 h 3 min" */
export function formatDuration(seconds: number | null): string {
  if (seconds === null) return '—';
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}
