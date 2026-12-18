import type { ReactElement } from 'react';
import type { HourlyForecast } from '../../api/types';

/** Width of one hour column in px; the list below uses the same width so points line up. */
export const HOUR_COLUMN_WIDTH = 64;

const HEIGHT = 88;
const LINE_TOP = 12;
const LINE_BOTTOM = 52;
const BAR_MAX_HEIGHT = 28;

interface HourlyChartProps {
  hours: HourlyForecast[];
}

/** Builds an SVG path for the temperature line, leaving gaps where data is missing. */
function temperaturePath(points: ({ x: number; y: number } | null)[]): string {
  let path = '';
  let drawing = false;
  for (const point of points) {
    if (!point) {
      drawing = false;
      continue;
    }
    path += `${drawing ? 'L' : 'M'}${point.x} ${point.y} `;
    drawing = true;
  }
  return path.trim();
}

/**
 * Decorative chart: the same values are listed as text right below it, so it is hidden
 * from assistive technology.
 */
export function HourlyChart({ hours }: HourlyChartProps): ReactElement {
  const width = hours.length * HOUR_COLUMN_WIDTH;
  const temperatures = hours.flatMap(hour => (hour.temperature === null ? [] : [hour.temperature]));
  const min = Math.min(...temperatures);
  const max = Math.max(...temperatures);
  // A flat day still gets a visible line in the middle.
  const range = max - min || 1;

  const centerX = (index: number) => index * HOUR_COLUMN_WIDTH + HOUR_COLUMN_WIDTH / 2;
  const points = hours.map((hour, index) =>
    hour.temperature === null
      ? null
      : {
          x: centerX(index),
          y: LINE_BOTTOM - ((hour.temperature - min) / range) * (LINE_BOTTOM - LINE_TOP)
        }
  );

  return (
    <svg
      className="hourly-chart"
      width={width}
      height={HEIGHT}
      viewBox={`0 0 ${width} ${HEIGHT}`}
      aria-hidden="true"
      focusable="false">
      {hours.map((hour, index) => {
        const probability = hour.precipitationProbability ?? 0;
        if (probability <= 0) return null;
        const barHeight = (probability / 100) * BAR_MAX_HEIGHT;
        return (
          <rect
            key={hour.time}
            className="hourly-chart__bar"
            x={centerX(index) - 8}
            y={HEIGHT - barHeight}
            width={16}
            height={barHeight}
            rx={3}
          />
        );
      })}
      <path className="hourly-chart__line" d={temperaturePath(points)} />
      {points.map((point, index) =>
        point ? (
          <circle
            key={hours[index]?.time}
            className="hourly-chart__point"
            cx={point.x}
            cy={point.y}
            r={3}
          />
        ) : null
      )}
    </svg>
  );
}
