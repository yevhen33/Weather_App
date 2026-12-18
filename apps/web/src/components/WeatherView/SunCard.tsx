import type { ReactElement } from 'react';
import { Card } from '@skyhood/ui';
import type { DailyForecast } from '../../api/types';
import { formatTime } from '../../lib/format';
import { formatDuration } from '../../lib/indices';
import { sunProgress } from '../../lib/sky';
import { useT } from '../../i18n';

const LEFT = 8;
const RIGHT = 342;
const HORIZON = 82;
/** The control point of the curve: the top of the arc is halfway to it. */
const CONTROL = -58;

interface SunCardProps {
  day: DailyForecast;
  /** Local date and time of the place. */
  localNow: string;
}

/** Sunrise, sunset and where the sun is between them. */
export function SunCard({ day, localNow }: SunCardProps): ReactElement {
  const t = useT();
  const progress = sunProgress(localNow, day.sunrise, day.sunset);

  return (
    <Card title={t.sun.title} note={formatDuration(day.daylightDuration, t)}>
      <svg
        viewBox="0 0 350 92"
        aria-hidden="true"
        focusable="false"
        className="mt-3 w-full fill-none">
        <path className="stroke-border" d={`M0 ${HORIZON}H350`} />
        <path
          className="stroke-text-muted"
          strokeDasharray="3 5"
          strokeWidth="1.5"
          d={`M${LEFT} ${HORIZON}Q${(LEFT + RIGHT) / 2} ${CONTROL} ${RIGHT} ${HORIZON}`}
        />
        {progress !== null && (
          <circle
            className="fill-sun"
            r="7"
            cx={LEFT + (RIGHT - LEFT) * progress}
            cy={
              HORIZON * ((1 - progress) ** 2 + progress ** 2) +
              CONTROL * 2 * progress * (1 - progress)
            }
          />
        )}
      </svg>
      <dl className="mt-2 flex justify-between">
        <div className="flex flex-col-reverse">
          <dt className="text-xs text-text-muted">{t.sun.sunrise}</dt>
          <dd className="font-medium">{formatTime(day.sunrise)}</dd>
        </div>
        <div className="flex flex-col-reverse text-right">
          <dt className="text-xs text-text-muted">{t.sun.sunset}</dt>
          <dd className="font-medium">{formatTime(day.sunset)}</dd>
        </div>
      </dl>
    </Card>
  );
}
