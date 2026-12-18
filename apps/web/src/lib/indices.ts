import type { PollenType } from '../api/types';
import type { Units } from '../store/unitsStore';
import { en, type Messages } from '../i18n/messages/en';

/** Visual severity shared by UV, AQI and pollen badges. */
export type Severity = 'good' | 'moderate' | 'poor';

export interface Level {
  label: string;
  severity: Severity;
}

interface Band<K extends string> {
  /** Upper bound, exclusive. */
  below: number;
  key: K;
  severity: Severity;
}

function findBand<K extends string>(value: number, bands: Band<K>[], top: Band<K>): Band<K> {
  return bands.find(candidate => value < candidate.below) ?? top;
}

function classify<K extends string>(
  value: number,
  bands: Band<K>[],
  top: Band<K>,
  labels: Record<K, string>
): Level {
  const band = findBand(value, bands, top);
  return { label: labels[band.key], severity: band.severity };
}

type UvKey = keyof Messages['levels']['uv'];
type AqiKey = keyof Messages['levels']['aqi'];
type PollenLevelKey = keyof Messages['levels']['pollen'];

// WHO UV index categories.
const UV_BANDS: Band<UvKey>[] = [
  { below: 3, key: 'low', severity: 'good' },
  { below: 6, key: 'moderate', severity: 'moderate' },
  { below: 8, key: 'high', severity: 'poor' },
  { below: 11, key: 'veryHigh', severity: 'poor' }
];
const UV_TOP: Band<UvKey> = { below: Infinity, key: 'extreme', severity: 'poor' };

export function uvLevel(value: number, t: Messages = en): Level {
  // UV is reported with decimals; the scale is defined on whole numbers.
  return classify(Math.round(value), UV_BANDS, UV_TOP, t.levels.uv);
}

// European Air Quality Index bands (EEA).
const EUROPEAN_AQI_BANDS: Band<AqiKey>[] = [
  { below: 20, key: 'good', severity: 'good' },
  { below: 40, key: 'fair', severity: 'good' },
  { below: 60, key: 'moderate', severity: 'moderate' },
  { below: 80, key: 'poor', severity: 'poor' },
  { below: 100, key: 'veryPoor', severity: 'poor' }
];
const EUROPEAN_AQI_TOP: Band<AqiKey> = { below: Infinity, key: 'extremelyPoor', severity: 'poor' };

// US EPA AQI categories.
const US_AQI_BANDS: Band<AqiKey>[] = [
  { below: 51, key: 'good', severity: 'good' },
  { below: 101, key: 'moderate', severity: 'moderate' },
  { below: 151, key: 'unhealthyForSensitive', severity: 'poor' },
  { below: 201, key: 'unhealthy', severity: 'poor' },
  { below: 301, key: 'veryUnhealthy', severity: 'poor' }
];
const US_AQI_TOP: Band<AqiKey> = { below: Infinity, key: 'hazardous', severity: 'poor' };

export type AqiScale = 'european' | 'us';

/** US visitors know the EPA scale; everyone else gets the European index. */
export function aqiScaleFor(units: Pick<Units, 'temperature'>): AqiScale {
  return units.temperature === 'fahrenheit' ? 'us' : 'european';
}

function aqiBand(value: number, scale: AqiScale): Band<AqiKey> {
  return scale === 'european'
    ? findBand(value, EUROPEAN_AQI_BANDS, EUROPEAN_AQI_TOP)
    : findBand(value, US_AQI_BANDS, US_AQI_TOP);
}

export function aqiLevel(value: number, scale: AqiScale, t: Messages = en): Level {
  const { key, severity } = aqiBand(value, scale);
  return { label: t.levels.aqi[key], severity };
}

export function aqiSeverity(value: number, scale: AqiScale): Severity {
  return aqiBand(value, scale).severity;
}

export type AirAdvice = keyof Messages['airQuality']['advice'];

const AIR_ADVICE: Record<AqiKey, AirAdvice> = {
  good: 'fine',
  fair: 'fine',
  moderate: 'sensitive',
  unhealthyForSensitive: 'sensitive',
  poor: 'less',
  unhealthy: 'less',
  veryPoor: 'stayIn',
  extremelyPoor: 'stayIn',
  veryUnhealthy: 'stayIn',
  hazardous: 'stayIn'
};

/** What the air quality means for going outside, after the EEA and EPA recommendations. */
export function airAdvice(value: number, scale: AqiScale): AirAdvice {
  return AIR_ADVICE[aqiBand(value, scale).key];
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

export function pollenLevel(type: PollenType, value: number, t: Messages = en): Level {
  const { low, high } = POLLEN_THRESHOLDS[type];
  const bands: Band<PollenLevelKey>[] = [
    { below: low, key: 'low', severity: 'good' },
    { below: high, key: 'moderate', severity: 'moderate' }
  ];
  return classify(
    value,
    bands,
    { below: Infinity, key: 'high', severity: 'poor' },
    t.levels.pollen
  );
}

/** Below this change over 3 hours (hPa) pressure counts as steady. */
const STEADY_PRESSURE_DELTA = 1;

export type PressureTrend = keyof Messages['pressureTrend'];

export function describePressureTrend(trend: number | null): PressureTrend | null {
  if (trend === null) return null;
  if (Math.abs(trend) < STEADY_PRESSURE_DELTA) return 'steady';
  return trend > 0 ? 'rising' : 'falling';
}

/** "8 h 3 min" */
export function formatDuration(seconds: number | null, t: Messages = en): string {
  if (seconds === null) return '—';
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const { hours: h, minutes: min } = t.units;
  return minutes === 0 ? `${hours} ${h}` : `${hours} ${h} ${minutes} ${min}`;
}
