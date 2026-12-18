import type { ReactElement } from 'react';
import { describeWeatherCode, type WeatherIconKind } from '../../lib/weatherCode';
import { useT } from '../../i18n';
import './WeatherIcon.scss';

interface WeatherIconProps {
  code: number | null;
  isDay?: boolean;
  size?: number;
}

const Sun = () => (
  <g className="weather-icon__sun">
    <circle cx="24" cy="24" r="8" />
    <path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M11.3 36.7l3.5-3.5M33.2 14.8l3.5-3.5" />
  </g>
);

const Moon = () => (
  <path className="weather-icon__moon" d="M34 28a12 12 0 1 1-14-16 10 10 0 0 0 14 16Z" />
);

const Cloud = ({ dy = 0 }: { dy?: number }) => (
  <path
    className="weather-icon__cloud"
    transform={`translate(0 ${dy})`}
    d="M14 34h21a7 7 0 0 0 0-14 10 10 0 0 0-19-2 8 8 0 0 0-2 16Z"
  />
);

const SmallCelestial = ({ isDay }: { isDay: boolean }) => (
  <g transform="translate(-6 -8) scale(0.8)">{isDay ? <Sun /> : <Moon />}</g>
);

const Drops = ({ heavy = false }: { heavy?: boolean }) => (
  <path
    className="weather-icon__rain"
    d={heavy ? 'M16 38l-2 5M24 38l-2 5M32 38l-2 5' : 'M18 38l-1.5 4M28 38l-1.5 4'}
  />
);

function renderKind(kind: WeatherIconKind, isDay: boolean): ReactElement {
  switch (kind) {
    case 'clear':
      return isDay ? <Sun /> : <Moon />;
    case 'partly-cloudy':
      return (
        <>
          <SmallCelestial isDay={isDay} />
          <Cloud dy={4} />
        </>
      );
    case 'cloudy':
      return <Cloud />;
    case 'fog':
      return (
        <>
          <Cloud dy={-4} />
          <path className="weather-icon__cloud" d="M10 38h28M14 43h20" />
        </>
      );
    case 'drizzle':
      return (
        <>
          <Cloud dy={-4} />
          <Drops />
        </>
      );
    case 'rain':
      return (
        <>
          <Cloud dy={-4} />
          <Drops heavy />
        </>
      );
    case 'snow':
      return (
        <>
          <Cloud dy={-4} />
          <path
            className="weather-icon__snow"
            d="M17 40h.01M24 42h.01M31 40h.01M20.5 45h.01M27.5 45h.01"
          />
        </>
      );
    case 'thunderstorm':
      return (
        <>
          <Cloud dy={-4} />
          <path className="weather-icon__bolt" d="M25 32l-5 7h6l-4 7" />
        </>
      );
  }
}

export function WeatherIcon({ code, isDay = true, size = 64 }: WeatherIconProps): ReactElement {
  const { icon, label } = describeWeatherCode(code, useT());
  return (
    <svg
      className="weather-icon"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label={label}
      data-icon={icon}
      focusable="false">
      {renderKind(icon, isDay)}
    </svg>
  );
}
