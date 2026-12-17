import type { ReactElement } from 'react';
import type { CurrentWeather, Place } from '../../api/types';
import { describeWeatherCode } from '../../lib/weatherCode';
import {
  describeTemperature,
  formatClockInTimeZone,
  formatNumber,
  formatPercent,
  formatPlaceSubtitle,
  formatTemperature,
  formatTime,
  formatTimeAgo,
  windDirectionLabel
} from '../../lib/format';
import { useNow } from '../../hooks/useNow';
import { useUnits } from '../../store/unitsStore';
import {
  formatPressure,
  formatVisibility,
  formatWindSpeed,
  TEMPERATURE_SYMBOLS
} from '../../lib/units';
import { useT } from '../../i18n';
import { describePressureTrend, uvLevel } from '../../lib/indices';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { Icon, type IconName } from '../Icon/Icon';
import './CurrentWeatherCard.scss';

interface Stat {
  icon: IconName;
  label: string;
  value: string;
  /** Short qualifier shown after the value, e.g. "Moderate" or "falling". */
  note?: string;
}

interface CurrentWeatherCardProps {
  place: Place;
  current: CurrentWeather;
  timezone: string;
  /** When the data was fetched (ms since epoch). */
  updatedAt: number;
  isRefreshing: boolean;
  /** The last background refresh failed; the data shown is older than it should be. */
  refreshFailed: boolean;
  isOffline: boolean;
  onRefresh: () => void;
}

export function CurrentWeatherCard({
  place,
  current,
  timezone,
  updatedAt,
  isRefreshing,
  refreshFailed,
  isOffline,
  onRefresh
}: CurrentWeatherCardProps): ReactElement {
  const t = useT();
  const { label } = describeWeatherCode(current.weatherCode, t);
  const subtitle = formatPlaceSubtitle(place);
  const now = useNow();
  const units = useUnits();
  const temperatureSymbol = TEMPERATURE_SYMBOLS[units.temperature];
  const pressureTrend = describePressureTrend(current.pressureTrend);
  const extraStats: Stat[] = [
    { icon: 'wind', label: t.current.gusts, value: formatWindSpeed(current.windGusts, units, t) },
    { icon: 'droplet', label: t.current.humidity, value: formatPercent(current.humidity) },
    {
      icon: 'umbrella',
      label: t.current.precipitation,
      value: formatPercent(current.precipitationProbability)
    },
    {
      icon: 'uv',
      label: t.current.uvIndex,
      value: current.uvIndex === null ? '—' : formatNumber(current.uvIndex, 0, t),
      note: current.uvIndex === null ? undefined : uvLevel(current.uvIndex, t).label
    },
    {
      icon: 'gauge',
      label: t.current.pressure,
      value: formatPressure(current.pressure, t),
      note: pressureTrend === null ? undefined : t.pressureTrend[pressureTrend]
    },
    {
      icon: 'eye',
      label: t.current.visibility,
      value: formatVisibility(current.visibility, units, t)
    },
    { icon: 'cloud', label: t.current.cloudCover, value: formatPercent(current.cloudCover) },
    { icon: 'thermometer', label: t.current.dewPoint, value: formatTemperature(current.dewPoint) }
  ];
  const localClock = formatClockInTimeZone(now, timezone);

  const ago = formatTimeAgo(updatedAt, now.getTime(), t);
  let freshness = t.current.updated(ago);
  if (isOffline) freshness = t.current.offline(ago);
  else if (isRefreshing) freshness = t.current.updating;
  else if (refreshFailed) freshness = t.current.refreshFailed(ago);

  return (
    <section className="current card" aria-labelledby="current-title">
      <header className="current__header">
        <h2 id="current-title" className="current__place">
          {place.name || t.current.yourLocation}
        </h2>
        {subtitle && <p className="current__subtitle">{subtitle}</p>}
        {localClock && <p className="current__meta">{t.current.localTime(localClock, timezone)}</p>}
        <p className="current__meta current__freshness">
          <span>
            {t.current.conditionsAsOf(formatTime(current.time))} · {freshness}
          </span>
          <button
            type="button"
            className="current__refresh"
            onClick={onRefresh}
            aria-disabled={isRefreshing || undefined}>
            {t.current.refresh}
          </button>
        </p>
      </header>

      <div className="current__main">
        <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={120} />
        <div>
          <p className="current__temp" data-testid="current-temp">
            <span aria-hidden="true">
              {formatTemperature(current.temperature)}
              <span className="current__unit">{temperatureSymbol}</span>
            </span>
            <span className="visually-hidden">
              {describeTemperature(current.temperature, units.temperature, t)}
            </span>
          </p>
          <p className="current__summary">{label}</p>
        </div>
      </div>

      <dl className="current__stats">
        <div className="current__stat">
          <dt>
            <Icon name="thermometer" size={18} /> {t.current.feelsLike}
          </dt>
          <dd>
            <span aria-hidden="true">{formatTemperature(current.feelsLike)}</span>
            <span className="visually-hidden">
              {describeTemperature(current.feelsLike, units.temperature, t)}
            </span>
          </dd>
        </div>
        <div className="current__stat">
          <dt>
            <Icon name="wind" size={18} /> {t.current.wind}
          </dt>
          <dd>
            {current.windDirection !== null && (
              <span
                className="current__wind-arrow"
                // Meteorological direction is where wind comes FROM; the arrow shows where it blows to.
                style={{ transform: `rotate(${current.windDirection}deg)` }}
                aria-hidden="true">
                <Icon name="arrow" size={16} />
              </span>
            )}
            {current.windSpeed === null
              ? '—'
              : `${formatWindSpeed(current.windSpeed, units, t)} ${windDirectionLabel(current.windDirection, t)}`.trim()}
          </dd>
        </div>
        {extraStats.map(stat => (
          <div key={stat.label} className="current__stat">
            <dt>
              <Icon name={stat.icon} size={18} /> {stat.label}
            </dt>
            <dd>
              {stat.value}
              {stat.note && <span className="current__stat-note">{stat.note}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
