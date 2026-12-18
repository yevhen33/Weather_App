import { useId, type ReactElement } from 'react';
import type { HourlyForecast as HourlyForecastEntry } from '../../api/types';
import {
  describeTemperature,
  formatPercent,
  formatTemperature,
  formatTime
} from '../../lib/format';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { HourlyChart } from './HourlyChart';
import { useUnits } from '../../store/unitsStore';
import { useT } from '../../i18n';
import './HourlyForecast.scss';

interface HourlyForecastProps {
  hours: HourlyForecastEntry[];
  title: string;
  /** Label the first entry "Now" (for the upcoming-hours strip). */
  startsNow?: boolean;
  /** Rendered inside another card (day details): no card chrome, smaller heading. */
  embedded?: boolean;
}

export function HourlyForecast({
  hours,
  title,
  startsNow = false,
  embedded = false
}: HourlyForecastProps): ReactElement | null {
  const headingId = useId();
  const t = useT();
  const unit = useUnits().temperature;
  if (hours.length === 0) return null;

  const Heading = embedded ? 'h4' : 'h2';
  const className = embedded ? 'hourly hourly--embedded' : 'hourly card';

  return (
    <section className={className} aria-labelledby={headingId}>
      <Heading id={headingId} className={embedded ? 'hourly__title' : 'section-title'}>
        {title}
      </Heading>
      <div
        className="hourly__scroller"
        // A scrollable region must be focusable so keyboard users can scroll it (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={t.hourly.scrollHint(title)}>
        <div className="hourly__track">
          <HourlyChart hours={hours} />
          <ol className="hourly__list">
            {hours.map((hour, index) => (
              <li key={hour.time} className="hourly__item">
                <span className="hourly__time">
                  {startsNow && index === 0 ? t.hourly.now : formatTime(hour.time)}
                </span>
                <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} size={32} />
                <span className="hourly__temp">
                  <span aria-hidden="true">{formatTemperature(hour.temperature)}</span>
                  <span className="visually-hidden">
                    {describeTemperature(hour.temperature, unit, t)},
                  </span>
                </span>
                <span className="hourly__precip">
                  <span aria-hidden="true">{formatPercent(hour.precipitationProbability)}</span>
                  <span className="visually-hidden">
                    {t.hourly.precipitationChance(formatPercent(hour.precipitationProbability))}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
