import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { useCurrentPlace, useRedetectLocation } from '../../hooks/queries';
import { useOnLocationAllowed } from '../../hooks/useOnLocationAllowed';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import { Button } from '../../components/Button/Button';
import { FavoriteLinks } from '../../components/SavedPlaces/SavedPlaces';
import './HomePage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';

export const HOME_FORECAST_DAYS = 14;

export default function HomePage(): ReactElement {
  usePageMeta(
    'Weather for your location',
    'Current weather, hourly and 14-day forecasts, air quality and pollen for where you are.'
  );
  const { data, isPending } = useCurrentPlace();
  const redetectLocation = useRedetectLocation();
  const isFallback = data?.fallbackReason !== undefined;

  useOnLocationAllowed(isFallback, () => void redetectLocation());

  return (
    <div className="page">
      <h1 className="visually-hidden">Weather for your location</h1>
      <FavoriteLinks />
      {isPending || !data ? (
        <Spinner label="Detecting your location…" />
      ) : (
        <>
          {data.fallbackReason && (
            <div className="home__notice">
              <p role="status">
                {data.fallbackReason} Showing weather for {data.place.name}.{' '}
                <Link to="/search">Search for your city</Link>
              </p>
              <Button variant="secondary" onClick={() => void redetectLocation()}>
                Use my location
              </Button>
            </div>
          )}
          <WeatherView place={data.place} days={HOME_FORECAST_DAYS} />
        </>
      )}
    </div>
  );
}
