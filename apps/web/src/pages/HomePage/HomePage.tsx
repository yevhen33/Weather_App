import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { useCurrentPlace, useRedetectLocation } from '../../hooks/queries';
import { useOnLocationAllowed } from '../../hooks/useOnLocationAllowed';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import { Button } from '../../components/Button/Button';
import { FavoriteChips } from '../../components/SavedPlaces/FavoriteChips';
import './HomePage.scss';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT } from '../../i18n';

export const HOME_FORECAST_DAYS = 14;

export default function HomePage(): ReactElement {
  const t = useT();
  usePageMeta(t.home.meta.title, t.home.meta.description);
  const { data, isPending } = useCurrentPlace();
  const redetectLocation = useRedetectLocation();
  const isFallback = data?.fallbackReason !== undefined;

  useOnLocationAllowed(isFallback, () => void redetectLocation());

  return (
    <div className="page">
      <h1 className="visually-hidden">{t.home.heading}</h1>
      <FavoriteChips activeId={data?.place.id} />
      {isPending || !data ? (
        <Spinner label={t.home.detecting} />
      ) : (
        <>
          {data.fallbackReason && (
            <div className="home__notice">
              <p role="status">
                {t.home.fallback(t.geolocation[data.fallbackReason], data.place.name)}{' '}
                <Link to="/search">{t.home.searchForCity}</Link>
              </p>
              <Button variant="secondary" onClick={() => void redetectLocation()}>
                {t.home.useMyLocation}
              </Button>
            </div>
          )}
          <WeatherView place={data.place} days={HOME_FORECAST_DAYS} />
        </>
      )}
    </div>
  );
}
