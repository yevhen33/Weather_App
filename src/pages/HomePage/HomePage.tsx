import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { useCurrentPlace } from '../../hooks/queries';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import './HomePage.scss';

export const HOME_FORECAST_DAYS = 14;

export default function HomePage(): ReactElement {
  const { data, isPending } = useCurrentPlace();

  return (
    <div className="page">
      <h1 className="visually-hidden">Weather for your location</h1>
      {isPending || !data ? (
        <Spinner label="Detecting your location…" />
      ) : (
        <>
          {data.fallbackReason && (
            <p className="home__notice" role="status">
              {data.fallbackReason} Showing weather for {data.place.name}.{' '}
              <Link to="/search">Search for your city</Link>
            </p>
          )}
          <WeatherView place={data.place} days={HOME_FORECAST_DAYS} />
        </>
      )}
    </div>
  );
}
