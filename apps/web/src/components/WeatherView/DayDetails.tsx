import type { ReactElement } from 'react';
import { classNames, FOCUS_RING } from '@skyhood/ui';
import type { DailyForecast, HourlyForecast } from '../../api/types';
import {
  describeTemperature,
  formatNumber,
  formatPercent,
  formatTemperature,
  formatTime
} from '../../lib/format';
import { uvLevel } from '../../lib/indices';
import { formatPrecipitation, formatWindSpeed } from '../../lib/units';
import { useUnits } from '../../store/unitsStore';
import { useT } from '../../i18n';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';

const STEP = 3;
/** From here on the chance of rain is worth noticing. */
const NOTABLE_PROBABILITY = 30;

interface DayDetailsProps {
  day: DailyForecast;
  hours: HourlyForecast[];
}

/** A day in numbers: every third hour and the main values. */
export function DayDetails({ day, hours }: DayDetailsProps): ReactElement {
  const t = useT();
  const text = t.daily;
  const units = useUnits();
  const shownHours = hours.filter(hour => Number(hour.time.slice(11, 13)) % STEP === 0);

  const feelsLike = [day.feelsLikeMin, day.feelsLikeMax].map(formatTemperature);
  const humidity =
    day.humidityMin === null || day.humidityMax === null
      ? '—'
      : `${Math.round(day.humidityMin)}–${formatPercent(day.humidityMax)}`;
  const metrics = [
    { label: text.feelsLike, value: text.range(feelsLike[0] ?? '', feelsLike[1] ?? '') },
    { label: text.humidity, value: humidity },
    { label: text.precipitation, value: formatPrecipitation(day.precipitationSum, units, t) },
    { label: text.wind, value: text.upTo(formatWindSpeed(day.windSpeedMax, units, t)) },
    { label: text.gusts, value: text.upTo(formatWindSpeed(day.windGustsMax, units, t)) },
    {
      label: text.uvIndex,
      value:
        day.uvIndexMax === null
          ? '—'
          : `${formatNumber(day.uvIndexMax, 0, t)}, ${uvLevel(day.uvIndexMax, t).label.toLocaleLowerCase(t.locale)}`
    },
    { label: text.sunrise, value: formatTime(day.sunrise) },
    { label: text.sunset, value: formatTime(day.sunset) }
  ];

  return (
    <div>
      {shownHours.length > 0 && (
        <div
          className={classNames('relative overflow-x-auto', FOCUS_RING)}
          // A scrollable region must be focusable so keyboard users can scroll it (WCAG 2.1.1).
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          role="region"
          aria-label={text.hours}>
          <ol className="grid min-w-120 auto-cols-fr grid-flow-col pb-4 text-center">
            {shownHours.map(hour => (
              <li key={hour.time} className="grid justify-items-center gap-1">
                <span className="text-xs text-text-muted">{formatTime(hour.time)}</span>
                <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} />
                <span className="font-medium">
                  <span aria-hidden="true">{formatTemperature(hour.temperature)}</span>
                  <span className="sr-only">
                    {describeTemperature(hour.temperature, units.temperature, t)}
                  </span>
                </span>
                <span
                  className={classNames(
                    'text-xs',
                    (hour.precipitationProbability ?? 0) >= NOTABLE_PROBABILITY
                      ? 'text-accent'
                      : 'text-text-muted'
                  )}>
                  <span aria-hidden="true">{formatPercent(hour.precipitationProbability)}</span>
                  <span className="sr-only">
                    {text.precipitationChance(formatPercent(hour.precipitationProbability))}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <dl className="grid grid-cols-2 md:grid-cols-4">
        {metrics.map(({ label, value }) => (
          <div key={label} className="border-t border-border py-3 pr-2">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="mt-0.5 font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
