import type { ReactElement } from 'react';
import { Card, classNames, FOCUS_RING } from '@skyhood/ui';
import type { HourlyForecast } from '../../api/types';
import { describeTemperature, formatTemperature, formatTime } from '../../lib/format';
import { UPCOMING_HOURS } from '../../lib/hourly';
import { useUnits } from '../../store/unitsStore';
import { useT } from '../../i18n';

/** One point every two hours. */
const STEP = 2;

const CHART_HEIGHT = 112;
const LINE_TOP = 36;
const LINE_BOTTOM = 92;
/** A smaller range isn't stretched to the full height: one degree would look like a jump. */
const MIN_RANGE = 4;

interface Point {
  hour: HourlyForecast;
  /** Null without a temperature: the line has a gap there. */
  y: number | null;
}

function toPoints(hours: HourlyForecast[]): Point[] {
  const values = hours.flatMap(hour => (hour.temperature === null ? [] : [hour.temperature]));
  const max = Math.max(...values);
  const range = Math.max(max - Math.min(...values), MIN_RANGE);
  // A flat line sits in the lower half, like a rise from the minimum would.
  const offset = range === MIN_RANGE ? (MIN_RANGE - (max - Math.min(...values))) / 2 : 0;
  return hours.map(hour => ({
    hour,
    y:
      hour.temperature === null
        ? null
        : LINE_TOP + ((max - hour.temperature + offset) / range) * (LINE_BOTTOM - LINE_TOP)
  }));
}

/** A smooth line through the points; x is a column, with the point in its middle. */
function linePath(points: Point[]): string {
  return points
    .map(({ y }, index) => {
      if (y === null) return '';
      const previous = points[index - 1]?.y ?? null;
      const x = index + 0.5;
      return previous === null ? `M${x} ${y}` : `C${index} ${previous} ${index} ${y} ${x} ${y}`;
    })
    .join('');
}

interface HoursCardProps {
  /** Starts with the current hour. */
  hours: HourlyForecast[];
  /** The measured temperature, so that "Now" is the same as above. */
  currentTemperature: number | null;
  note: string;
  /** When to go outside. Null while it's unknown: its line stays empty, so nothing moves. */
  advice: string | null;
  className?: string;
}

export function HoursCard({
  hours,
  currentTemperature,
  note,
  advice,
  className
}: HoursCardProps): ReactElement | null {
  const t = useT();
  const unit = useUnits().temperature;
  const title = t.hourly.title(UPCOMING_HOURS);
  const points = toPoints(
    hours
      .filter((_, index) => index % STEP === 0)
      .map((hour, index) =>
        index === 0 && currentTemperature !== null
          ? { ...hour, temperature: currentTemperature }
          : hour
      )
  );
  if (points.length === 0) return null;

  return (
    <Card title={title} note={note} className={className}>
      <div
        className={classNames('-mx-5 mt-2 overflow-x-auto px-5 md:-mx-6 md:px-6', FOCUS_RING)}
        // A scrollable region must be focusable so keyboard users can scroll it (WCAG 2.1.1).
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={t.hourly.scrollHint(title)}>
        <div className="relative min-w-174">
          <svg
            viewBox={`0 0 ${points.length} ${CHART_HEIGHT}`}
            height={CHART_HEIGHT}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
            className="absolute inset-x-0 top-0 w-full fill-none stroke-accent stroke-2">
            <path d={linePath(points)} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          </svg>
          <ol className="grid auto-cols-fr grid-flow-col text-center">
            {points.map(({ hour, y }, index) => (
              <li key={hour.time} className="relative">
                <p className="relative" style={{ height: CHART_HEIGHT }}>
                  <span
                    className="absolute inset-x-0 font-medium"
                    style={{ top: (y ?? LINE_BOTTOM) - 34 }}>
                    <span aria-hidden="true">{formatTemperature(hour.temperature)}</span>
                    <span className="sr-only">
                      {describeTemperature(hour.temperature, unit, t)}
                    </span>
                  </span>
                  {index === 0 && y !== null && (
                    <span
                      className="absolute left-1/2 size-4 -translate-1/2 rounded-full border-2 border-card bg-accent"
                      style={{ top: y }}
                    />
                  )}
                </p>
                <p
                  className={classNames(
                    'border-t border-border pt-3 text-xs',
                    index === 0 ? 'font-medium' : 'text-text-muted'
                  )}>
                  {index === 0 ? t.hourly.now : formatTime(hour.time)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="mt-4 min-h-5 text-sm">{advice}</p>
    </Card>
  );
}
