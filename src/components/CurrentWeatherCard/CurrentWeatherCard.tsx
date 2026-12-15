import type { ReactElement } from 'react';
import type { CurrentWeather, Place } from '../../api/types';
import { describeWeatherCode } from '../../lib/weatherCode';
import {
  formatNumber,
  formatPercent,
  formatPlaceSubtitle,
  formatTemperature,
  formatTime,
  windDirectionLabel
} from '../../lib/format';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { Icon } from '../Icon/Icon';
import './CurrentWeatherCard.scss';

interface CurrentWeatherCardProps {
  place: Place;
  current: CurrentWeather;
  timezone: string;
}

export function CurrentWeatherCard({
  place,
  current,
  timezone
}: CurrentWeatherCardProps): ReactElement {
  const { label } = describeWeatherCode(current.weatherCode);
  const subtitle = formatPlaceSubtitle(place);

  return (
    <section className="current card" aria-labelledby="current-title">
      <header className="current__header">
        <h2 id="current-title" className="current__place">
          {place.name}
        </h2>
        {subtitle && <p className="current__subtitle">{subtitle}</p>}
        <p className="current__meta">
          Local time {formatTime(current.time)} · {timezone}
        </p>
      </header>

      <div className="current__main">
        <WeatherIcon code={current.weatherCode} isDay={current.isDay} size={120} />
        <div>
          <p className="current__temp" data-testid="current-temp">
            {formatTemperature(current.temperature)}
            <span className="current__unit">C</span>
          </p>
          <p className="current__summary">{label}</p>
        </div>
      </div>

      <dl className="current__stats">
        <div className="current__stat">
          <dt>
            <Icon name="thermometer" size={18} /> Feels like
          </dt>
          <dd>{formatTemperature(current.feelsLike)}</dd>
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
              : `${formatNumber(current.windSpeed)} m/s ${windDirectionLabel(current.windDirection)}`.trim()}
          </dd>
        </div>
      </dl>
    </section>
  );
}
