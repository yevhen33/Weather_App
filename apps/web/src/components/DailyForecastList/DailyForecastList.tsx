import type { ReactElement } from 'react';
import type { DailyForecast } from '../../api/types';
import {
  describeTemperature,
  formatDayLabel,
  formatPercent,
  formatShortDate,
  formatTemperature,
  formatTime
} from '../../lib/format';
import { WeatherIcon } from '../WeatherIcon/WeatherIcon';
import { Icon } from '../Icon/Icon';
import { useUnits } from '../../store/unitsStore';
import { formatWindSpeed } from '../../lib/units';
import { useT } from '../../i18n';
import './DailyForecastList.scss';

interface DailyForecastListProps {
  days: DailyForecast[];
  /** The place's current local date ("2026-12-17"), for "Today" / "Tomorrow". */
  today: string;
}

export function DailyForecastList({ days, today }: DailyForecastListProps): ReactElement {
  const t = useT();
  const units = useUnits();
  const unit = units.temperature;
  return (
    <section className="daily card" aria-labelledby="daily-title">
      <h2 id="daily-title" className="section-title">
        {t.daily.title(days.length)}
      </h2>
      <ol className="daily__list">
        {days.map(day => (
          <li key={day.date} className="daily__item" data-testid="daily-item">
            <div className="daily__day">
              <span className="daily__day-name">{formatDayLabel(day.date, today, t)}</span>
              <span className="daily__date">{formatShortDate(day.date, t)}</span>
            </div>
            <WeatherIcon code={day.weatherCode} size={44} />
            <div className="daily__temps">
              <span className="daily__max">
                <span aria-hidden="true">{formatTemperature(day.tempMax)}</span>
                <span className="visually-hidden">
                  {t.daily.high(describeTemperature(day.tempMax, unit, t))}
                </span>
              </span>
              <span className="daily__min">
                <span aria-hidden="true">{formatTemperature(day.tempMin)}</span>
                <span className="visually-hidden">
                  {t.daily.low(describeTemperature(day.tempMin, unit, t))}
                </span>
              </span>
            </div>
            <dl className="daily__extra">
              <div>
                <dt>
                  <Icon name="umbrella" size={14} title={t.daily.precipitationProbability} />
                </dt>
                <dd>{formatPercent(day.precipitationProbability)}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="wind" size={14} title={t.daily.maxWind} />
                </dt>
                <dd>{formatWindSpeed(day.windSpeedMax, units, t)}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="sunrise" size={14} title={t.daily.sunrise} />
                </dt>
                <dd>{formatTime(day.sunrise)}</dd>
              </div>
              <div>
                <dt>
                  <Icon name="sunset" size={14} title={t.daily.sunset} />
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
