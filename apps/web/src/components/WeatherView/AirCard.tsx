import type { ReactElement } from 'react';
import { Card, classNames } from '@skyhood/ui';
import type { AirQuality, Place, PollenType } from '../../api/types';
import { useAirQuality } from '../../hooks/queries';
import { formatNumber } from '../../lib/format';
import {
  airAdvice,
  aqiLevel,
  pollenLevel,
  aqiScaleFor,
  type AqiScale,
  type Severity
} from '../../lib/indices';
import { useUnits } from '../../store/unitsStore';
import { useT, type Messages } from '../../i18n';

/** Where the bar is full: the start of the worst level. */
const SCALE_MAX: Record<AqiScale, number> = { european: 100, us: 300 };

const TEXT_COLORS: Record<Severity, string> = {
  good: 'text-good',
  moderate: 'text-warning',
  poor: 'text-danger'
};

const BAR_COLORS: Record<Severity, string> = {
  good: 'bg-good',
  moderate: 'bg-sun',
  poor: 'bg-danger'
};

function IndexBar({ value, severity }: { value: number; severity: Severity }): ReactElement {
  const position = `${Math.min(Math.max(value, 0), 100)}%`;
  return (
    <div aria-hidden="true" className="relative mt-3 h-1.5 rounded-full bg-track">
      <div
        className={classNames('h-full rounded-full', BAR_COLORS[severity])}
        style={{ width: position }}
      />
      <div
        className="absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 border-text bg-card"
        style={{ left: position }}
      />
    </div>
  );
}

interface AirDataProps {
  air: AirQuality;
  scale: AqiScale;
}

function AirData({ air, scale }: AirDataProps): ReactElement {
  const t = useT();
  const text = t.airQuality;
  const index = scale === 'us' ? air.usAqi : air.europeanAqi;
  const level = index === null ? null : aqiLevel(index, scale, t);
  const pollen = Object.entries(air.pollen) as [PollenType, number][];
  const significantPollen = pollen.filter(([, value]) => value >= 1);

  return (
    <>
      <p className="mt-2 flex items-baseline gap-3">
        <span className="text-2xl">{index === null ? '—' : Math.round(index)}</span>
        {level && (
          <span className={classNames('text-sm font-medium', TEXT_COLORS[level.severity])}>
            {level.label}
          </span>
        )}
      </p>
      {index !== null && level && (
        <>
          <IndexBar value={(index / SCALE_MAX[scale]) * 100} severity={level.severity} />
          <p className="mt-3 text-sm text-text-secondary">{text.advice[airAdvice(index, scale)]}</p>
        </>
      )}
      <dl className="mt-4 grid grid-cols-4 gap-2">
        {pollutants(air, t).map(({ label, value }) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-xs text-text-muted">{label}</dt>
            <dd className="font-medium">
              {formatNumber(value, 0, t)}
              {value !== null && <span className="sr-only"> {t.units.micrograms}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {pollen.length > 0 && (
        <div className="mt-4 flex justify-between gap-4 border-t border-border pt-4 text-sm">
          <h3 className="font-sans text-sm text-text-secondary">{text.pollen}</h3>
          {significantPollen.length === 0 ? (
            <p>{text.noPollen}</p>
          ) : (
            <ul className="grid gap-1 text-right">
              {significantPollen.map(([type, value]) => {
                const { label, severity } = pollenLevel(type, value, t);
                return (
                  <li key={type}>
                    {t.pollenTypes[type]},{' '}
                    <span className={classNames('font-medium', TEXT_COLORS[severity])}>
                      {label.toLocaleLowerCase(t.locale)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

function pollutants(air: AirQuality, t: Messages): { label: string; value: number | null }[] {
  return [
    { label: 'PM2.5', value: air.pm25 },
    { label: 'PM10', value: air.pm10 },
    { label: t.airQuality.ozone, value: air.ozone },
    { label: 'NO₂', value: air.nitrogenDioxide }
  ];
}

/** Air quality index, main pollutants and (in Europe) pollen. Fails quietly: it's secondary data. */
export function AirCard({ place }: { place: Place }): ReactElement {
  const t = useT();
  const text = t.airQuality;
  const { data, isPending } = useAirQuality(place);
  const scale = aqiScaleFor(useUnits());

  return (
    <Card title={text.title} note={scale === 'us' ? text.usScale : text.europeanScale}>
      {data ? (
        <AirData air={data} scale={scale} />
      ) : (
        // As tall as the data, so the cards below don't move.
        <p className="mt-2 min-h-53 text-sm text-text-muted">
          {isPending ? text.loading : text.unavailable}
        </p>
      )}
    </Card>
  );
}
