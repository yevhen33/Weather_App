import type { ReactElement } from 'react';
import type { AirQuality, Place, PollenType } from '../../api/types';
import { useAirQuality } from '../../hooks/queries';
import { useUnits } from '../../store/unitsStore';
import { aqiLevel, pollenLevel, POLLEN_LABELS, type AqiScale, type Level } from '../../lib/indices';
import { formatNumber } from '../../lib/format';
import { Icon } from '../Icon/Icon';
import './AirQualityCard.scss';

interface AirQualityCardProps {
  place: Place;
}

interface Pollutant {
  key: string;
  label: string;
  value: number | null;
}

const POLLUTANTS = (air: AirQuality): Pollutant[] => [
  { key: 'pm25', label: 'PM2.5', value: air.pm25 },
  { key: 'pm10', label: 'PM10', value: air.pm10 },
  { key: 'o3', label: 'Ozone', value: air.ozone },
  { key: 'no2', label: 'NO₂', value: air.nitrogenDioxide }
];

function LevelBadge({ level }: { level: Level }): ReactElement {
  return <span className={`aq-badge aq-badge--${level.severity}`}>{level.label}</span>;
}

/** Air quality index, main pollutants and (in Europe) pollen. Fails quietly: it's secondary data. */
export function AirQualityCard({ place }: AirQualityCardProps): ReactElement | null {
  const { data, isPending, isError } = useAirQuality(place);
  const units = useUnits();
  // US visitors know the EPA scale; everyone else gets the European index.
  const scale: AqiScale = units.temperature === 'fahrenheit' ? 'us' : 'european';

  let body: ReactElement;
  if (isPending) {
    body = <p className="air-quality__muted">Loading air quality…</p>;
  } else if (isError && data === undefined) {
    body = <p className="air-quality__muted">Air quality data is unavailable right now.</p>;
  } else {
    const index = scale === 'us' ? data.usAqi : data.europeanAqi;
    const pollen = Object.entries(data.pollen) as [PollenType, number][];
    const significantPollen = pollen.filter(([, value]) => value >= 1);

    body = (
      <>
        <div className="air-quality__index">
          <span className="air-quality__value">{index === null ? '—' : Math.round(index)}</span>
          <div>
            {index !== null && <LevelBadge level={aqiLevel(index, scale)} />}
            <p className="air-quality__scale">{scale === 'us' ? 'US AQI (EPA)' : 'European AQI'}</p>
          </div>
        </div>

        <dl className="air-quality__list">
          {POLLUTANTS(data).map(pollutant => (
            <div key={pollutant.key} className="air-quality__item">
              <dt>{pollutant.label}</dt>
              <dd>
                {pollutant.value === null ? '—' : `${formatNumber(pollutant.value, 0)} μg/m³`}
              </dd>
            </div>
          ))}
        </dl>

        {pollen.length > 0 && (
          <div className="air-quality__pollen">
            <h3 className="air-quality__subtitle">Pollen</h3>
            {significantPollen.length === 0 ? (
              <p className="air-quality__muted">No significant pollen right now.</p>
            ) : (
              <dl className="air-quality__list">
                {significantPollen.map(([type, value]) => (
                  <div key={type} className="air-quality__item">
                    <dt>{POLLEN_LABELS[type]}</dt>
                    <dd>
                      <LevelBadge level={pollenLevel(type, value)} />
                      <span className="air-quality__muted">{formatNumber(value, 0)} grains/m³</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
      </>
    );
  }

  return (
    <section className="air-quality card" aria-labelledby="air-quality-title">
      <h2 id="air-quality-title" className="air-quality__title">
        <Icon name="leaf" size={20} /> Air quality
      </h2>
      {body}
    </section>
  );
}
