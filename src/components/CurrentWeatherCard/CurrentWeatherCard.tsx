import type { ReactElement } from 'react';
import type { CurrentWeather, Place } from '../../api/types';
import { describeWeatherCode } from '../../lib/weatherCode';
import {
  describeTemperature,
  formatClockInTimeZone,
  formatPercent,
  formatPlaceSubtitle,
  formatTemperature,
  formatTime,
  formatTimeAgo,
  windDirectionLabel
} from '../../lib/format';
import { useNow } from '../../hooks/useNow';
import { useUnits } from '../../store/unitsStore';
import { formatWindSpeed, TEMPERATURE_LABELS } from '../../lib/units';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { Icon } from '../Icon/Icon';
import './CurrentWeatherCard.scss';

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
  const { label } = describeWeatherCode(current.weatherCode);
  const subtitle = formatPlaceSubtitle(place);
  const now = useNow();
  const units = useUnits();
  const temperatureUnit = TEMPERATURE_LABELS[units.temperature];
  const localClock = formatClockInTimeZone(now, timezone);

  let freshness = `updated ${formatTimeAgo(updatedAt, now.getTime())}`;
  if (isOffline) freshness = `offline, last checked ${formatTimeAgo(updatedAt, now.getTime())}`;
  else if (isRefreshing) freshness = 'updating…';
  else if (refreshFailed)
    freshness = `couldn't update, last checked ${formatTimeAgo(updatedAt, now.getTime())}`;

  return (
    <section className="current card" aria-labelledby="current-title">
      <header className="current__header">
        <h2 id="current-title" className="current__place">
          {place.name}
        </h2>
        {subtitle && <p className="current__subtitle">{subtitle}</p>}
        {localClock && (
          <p className="current__meta">
            Local time {localClock} · {timezone}
          </p>
        )}
        <p className="current__meta current__freshness">
          <span>
            Conditions as of {formatTime(current.time)} · {freshness}
          </span>
          <button
            type="button"
            className="current__refresh"
            onClick={onRefresh}
            aria-disabled={isRefreshing || undefined}>
            Refresh
          </button>
        </p>
      </header>

      <div className="current__main">
        <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={120} />
        <div>
          <p className="current__temp" data-testid="current-temp">
            <span aria-hidden="true">
              {formatTemperature(current.temperature)}
              <span className="current__unit">{temperatureUnit.symbol}</span>
            </span>
            <span className="visually-hidden">
              {describeTemperature(current.temperature, temperatureUnit.name)}
            </span>
          </p>
          <p className="current__summary">{label}</p>
        </div>
      </div>

      <dl className="current__stats">
        <div className="current__stat">
          <dt>
            <Icon name="thermometer" size={18} /> Feels like
          </dt>
          <dd>
            <span aria-hidden="true">{formatTemperature(current.feelsLike)}</span>
            <span className="visually-hidden">
              {describeTemperature(current.feelsLike, temperatureUnit.name)}
            </span>
          </dd>
        </div>
        <div className="current__stat">
          <dt>
            <Icon name="droplet" size={18} /> Humidity
          </dt>
          <dd>{formatPercent(current.humidity)}</dd>
        </div>
        <div className="current__stat">
          <dt>
            <Icon name="umbrella" size={18} /> Precipitation
          </dt>
          <dd>{formatPercent(current.precipitationProbability)}</dd>
        </div>
        <div className="current__stat">
          <dt>
            <Icon name="wind" size={18} /> Wind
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
              : `${formatWindSpeed(current.windSpeed, units)} ${windDirectionLabel(current.windDirection)}`.trim()}
          </dd>
        </div>
      </dl>
    </section>
  );
}
