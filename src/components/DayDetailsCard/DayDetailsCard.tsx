import { useId, useState, type ReactElement } from 'react';
import type { DailyForecast, HourlyForecast as HourlyForecastEntry } from '../../api/types';
import { describeWeatherCode } from '../../lib/weatherCode';
import {
  describeTemperature,
  formatDayLabel,
  formatNumber,
  formatPercent,
  formatShortDate,
  formatTemperature,
  formatTime
} from '../../lib/format';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { HourlyForecast } from '../HourlyForecast/HourlyForecast';
import './DayDetailsCard.scss';

interface DayDetailsCardProps {
  day: DailyForecast;
  index: number;
  /** This day's hours; enables the "Hourly forecast" disclosure. */
  hours?: HourlyForecastEntry[];
}

function withUnit(value: string, unit: string): string {
  return value === '—' ? value : `${value} ${unit}`;
}

interface Detail {
  label: string;
  value: string;
}

export function DayDetailsCard({ day, index, hours = [] }: DayDetailsCardProps): ReactElement {
  const { label } = describeWeatherCode(day.weatherCode);
  const headingId = `day-${day.date}`;
  const hourlyId = useId();
  const [showHourly, setShowHourly] = useState(false);
  const dayLabel = formatDayLabel(day.date, index);

  const details: Detail[] = [
    {
      label: 'Feels like',
      value: `${formatTemperature(day.feelsLikeMin)} … ${formatTemperature(day.feelsLikeMax)}`
    },
    {
      label: 'Humidity',
      value: `${formatPercent(day.humidityMin)} … ${formatPercent(day.humidityMax)}`
    },
    { label: 'Precip. chance', value: formatPercent(day.precipitationProbability) },
    { label: 'Precipitation', value: withUnit(formatNumber(day.precipitationSum), 'mm') },
    { label: 'Max wind', value: withUnit(formatNumber(day.windSpeedMax), 'm/s') },
    { label: 'Wind gusts', value: withUnit(formatNumber(day.windGustsMax), 'm/s') },
    { label: 'Sunrise', value: formatTime(day.sunrise) },
    { label: 'Sunset', value: formatTime(day.sunset) },
    {
      label: 'UV index',
      value: formatNumber(day.uvIndexMax)
    }
  ];

  return (
    <article className="day-details card" aria-labelledby={headingId}>
      <header className="day-details__header">
        <h3 id={headingId} className="day-details__title">
          {dayLabel}
        </h3>
        <span className="day-details__date">{formatShortDate(day.date)}</span>
      </header>
      <div className="day-details__summary">
        <WeatherIcon code={day.weatherCode} size={72} />
        <div>
          <p className="day-details__temps">
            <span aria-hidden="true">{formatTemperature(day.tempMax)}</span>
            <span className="day-details__min" aria-hidden="true">
              {formatTemperature(day.tempMin)}
            </span>
            <span className="visually-hidden">
              High {describeTemperature(day.tempMax)}, low {describeTemperature(day.tempMin)}
            </span>
          </p>
          <p className="day-details__phrase">{label}</p>
        </div>
      </div>
      <dl className="day-details__grid">
        {details.map(detail => (
          <div key={detail.label} className="day-details__item">
            <dt>{detail.label}</dt>
            <dd>{detail.value}</dd>
          </div>
        ))}
      </dl>
      {hours.length > 0 && (
        <>
          <button
            type="button"
            className="day-details__toggle"
            aria-expanded={showHourly}
            aria-controls={hourlyId}
            onClick={() => setShowHourly(open => !open)}>
            {showHourly ? 'Hide hourly forecast' : 'Show hourly forecast'}
          </button>
          <div id={hourlyId} hidden={!showHourly}>
            {showHourly && (
              <HourlyForecast hours={hours} title={`Hourly forecast, ${dayLabel}`} embedded />
            )}
          </div>
        </>
      )}
    </article>
  );
}
