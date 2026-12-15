import type { ReactElement } from 'react';
import type { DailyForecast } from '../../api/types';
import { describeWeatherCode } from '../../lib/weatherCode';
import {
  formatDayLabel,
  formatNumber,
  formatPercent,
  formatShortDate,
  formatTemperature,
  formatTime
} from '../../lib/format';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { Icon } from '../Icon/Icon';
import './DailyForecastList.scss';

interface DailyForecastListProps {
  days: DailyForecast[];
}

export function DailyForecastList({ days }: DailyForecastListProps): ReactElement {
  return (
    <section className="daily card" aria-labelledby="daily-title">
      <h2 id="daily-title" className="section-title">
        {days.length}-day forecast
      </h2>
      <ol className="daily__list">
        {days.map((day, index) => (
          <li key={day.date} className="daily__item" data-testid="daily-item">
            <div className="daily__day">
              <span className="daily__day-name">{formatDayLabel(day.date, index)}</span>
              <span className="daily__date">{formatShortDate(day.date)}</span>
            </div>
            <WeatherIcon code={day.weatherCode} size={44} />
            <span className="visually-hidden">{describeWeatherCode(day.weatherCode).label}</span>
            <div className="daily__temps">
              <span className="daily__max" aria-label="Maximum temperature">
                {formatTemperature(day.tempMax)}
              </span>
              <span className="daily__min" aria-label="Minimum temperature">
                {formatTemperature(day.tempMin)}
              </span>
            </div>
            <dl className="daily__extra">
              <div>
                <dt>
                  <Icon name="umbrella" size={14} title="Precipitation probability" />
                </dt>
                <dd>{formatPercent(day.precipitationProbability)}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="wind" size={14} title="Maximum wind speed" />
                </dt>
                <dd>{day.windSpeedMax === null ? '—' : `${formatNumber(day.windSpeedMax)} m/s`}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="sunrise" size={14} title="Sunrise" />
                </dt>
                <dd>{formatTime(day.sunrise)}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="sunset" size={14} title="Sunset" />
                </dt>
                <dd>{formatTime(day.sunset)}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </section>
  );
}
