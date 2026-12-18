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
import { useUnits } from '../../store/unitsStore';
import { formatDuration, uvLevel } from '../../lib/indices';
import { formatPrecipitation, formatWindSpeed } from '../../lib/units';
import { useT } from '../../i18n';
import './DayDetailsCard.scss';

interface DayDetailsCardProps {
  day: DailyForecast;
  /** The place's current local date ("2026-12-17"), for "Today" / "Tomorrow". */
  today: string;
  /** This day's hours; enables the "Hourly forecast" disclosure. */
  hours?: HourlyForecastEntry[];
}

interface Detail {
  label: string;
  value: string;
}

export function DayDetailsCard({ day, today, hours = [] }: DayDetailsCardProps): ReactElement {
  const t = useT();
  const { label } = describeWeatherCode(day.weatherCode, t);
  const headingId = `day-${day.date}`;
  const hourlyId = useId();
  const [showHourly, setShowHourly] = useState(false);
  const dayLabel = formatDayLabel(day.date, today, t);
  const units = useUnits();
  const unit = units.temperature;
  const text = t.dayDetails;

  const details: Detail[] = [
    {
      label: text.feelsLike,
      value: `${formatTemperature(day.feelsLikeMin)} … ${formatTemperature(day.feelsLikeMax)}`
    },
    {
      label: text.humidity,
      value: `${formatPercent(day.humidityMin)} … ${formatPercent(day.humidityMax)}`
    },
    { label: text.precipitationChance, value: formatPercent(day.precipitationProbability) },
    { label: text.precipitation, value: formatPrecipitation(day.precipitationSum, units, t) },
    { label: text.maxWind, value: formatWindSpeed(day.windSpeedMax, units, t) },
    { label: text.windGusts, value: formatWindSpeed(day.windGustsMax, units, t) },
    { label: text.sunrise, value: formatTime(day.sunrise) },
    { label: text.sunset, value: formatTime(day.sunset) },
    { label: text.daylight, value: formatDuration(day.daylightDuration, t) },
    {
      label: text.uvIndex,
      value:
        day.uvIndexMax === null
          ? '—'
          : `${formatNumber(day.uvIndexMax, 0, t)} · ${uvLevel(day.uvIndexMax, t).label}`
    }
  ];

  return (
    <article className="day-details card" aria-labelledby={headingId}>
      <header className="day-details__header">
        <h3 id={headingId} className="day-details__title">
          {dayLabel}
        </h3>
        <span className="day-details__date">{formatShortDate(day.date, t)}</span>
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
              {text.highLow(
                describeTemperature(day.tempMax, unit, t),
                describeTemperature(day.tempMin, unit, t)
              )}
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
            {showHourly ? text.hideHourly : text.showHourly}
          </button>
          <div id={hourlyId} hidden={!showHourly}>
            {showHourly && (
              <HourlyForecast hours={hours} title={t.hourly.dayTitle(dayLabel)} embedded />
            )}
          </div>
        </>
      )}
    </article>
  );
}
