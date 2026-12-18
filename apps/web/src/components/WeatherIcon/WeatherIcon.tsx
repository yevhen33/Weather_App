import type { ReactElement } from 'react';
import { classNames } from '@skyhood/ui';
import { precipitationKind } from '../../lib/precipitation';
import { describeWeatherCode, type WeatherIconKind } from '../../lib/weatherCode';
import { useT } from '../../i18n';

const CLOUD = 'M7 19h10.5a4.5 4.5 0 0 0 .6-9A6 6 0 0 0 6.6 9.2 5 5 0 0 0 7 19Z';
/** The same cloud, higher and a little smaller, with room for what falls from it. */
const HIGH_CLOUD = 'M7 15h10.5a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 7.4 6.3 4.37 4.37 0 0 0 7 15Z';
const SUN =
  'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4';
const MOON = 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z';
/** A low cloud with the sun or the moon behind its right side. */
const LOW_CLOUD = 'M6.5 20h9a3.8 3.8 0 0 0 .5-7.57A5.2 5.2 0 0 0 6.2 11.7 4.2 4.2 0 0 0 6.5 20Z';
const SUN_BEHIND =
  'M12.7 6.2a3.6 3.6 0 1 1 6.1 3.7M16 1.5v1.2M22.5 8h-1.2M20.6 3.4l-.9.9M11.4 3.4l.9.9';
const MOON_BEHIND = 'M13 5.7A5.2 5.2 0 0 1 16.3 2a4.3 4.3 0 0 0 5.5 5.7 5.2 5.2 0 0 1-2.6 3.1';

const PATHS: Record<WeatherIconKind, string> = {
  clear: SUN,
  'partly-cloudy': `${LOW_CLOUD}${SUN_BEHIND}`,
  cloudy: CLOUD,
  fog: `${HIGH_CLOUD}M6 18.5h12M9 21.5h6`,
  drizzle: `${HIGH_CLOUD}M10 18l-1 3M15 18l-1 3`,
  rain: `${HIGH_CLOUD}M9 18l-1 3M13 18l-1 3M17 18l-1 3`,
  snow: `${HIGH_CLOUD}M8 18.3v.1M12.5 18.3v.1M17 18.3v.1M10.2 21.3v.1M14.8 21.3v.1`,
  thunderstorm: `${HIGH_CLOUD}M13 16.5l-2.5 3h3.5l-2.5 3`
};

function pathFor(kind: WeatherIconKind, isDay: boolean): string {
  if (isDay) return PATHS[kind];
  if (kind === 'clear') return MOON;
  return kind === 'partly-cloudy' ? `${LOW_CLOUD}${MOON_BEHIND}` : PATHS[kind];
}

interface WeatherIconProps {
  code: number | null;
  isDay?: boolean;
  size?: number;
  /** The condition is written next to the icon. */
  decorative?: boolean;
}

export function WeatherIcon({
  code,
  isDay = true,
  size = 22,
  decorative = false
}: WeatherIconProps): ReactElement {
  const { icon, label } = describeWeatherCode(code, useT());
  return (
    <svg
      className={classNames(
        'shrink-0',
        precipitationKind(code) ? 'text-accent' : 'text-text-secondary'
      )}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      data-icon={icon}
      focusable="false">
      <path d={pathFor(icon, isDay)} />
    </svg>
  );
}
