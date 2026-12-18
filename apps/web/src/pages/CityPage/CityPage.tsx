import { useEffect, type ReactElement } from 'react';
import { Link, useParams } from 'react-router';
import { usePlace } from '../../hooks/queries';
import { usePageMeta } from '../../hooks/usePageMeta';
import { usePlacesStore } from '../../store/placesStore';
import { FavoriteButton } from '../../components/FavoriteButton/FavoriteButton';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import { ErrorState } from '../../components/ErrorState/ErrorState';
import { HttpError, InvalidResponseError } from '../../api/http';
import { toUserMessage } from '../../lib/errorMessages';
import { useT } from '../../i18n';

export const CITY_FORECAST_DAYS = 7;

function parseId(raw: string | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined;
  return Number(raw);
}

export default function CityPage(): ReactElement {
  const t = useT();
  const text = t.city;
  const id = parseId(useParams().id);
  const { data: place, isPending, isError, error, refetch, fetchStatus } = usePlace(id);
  // A bad or unknown id comes back as a 4xx or an error body; anything else is a connection problem.
  const isNotFound =
    error instanceof InvalidResponseError ||
    (error instanceof HttpError && error.status >= 400 && error.status < 500);
  let pageTitle = text.metaTitle;
  let description = text.metaDescription;
  if (id === undefined || isNotFound) {
    pageTitle = text.notFound;
  } else if (place) {
    const placeName = [place.name, place.country].filter(Boolean).join(', ');
    pageTitle = text.weatherIn(place.name);
    description = text.placeDescription(CITY_FORECAST_DAYS, placeName);
  }
  usePageMeta(pageTitle, description);

  const addRecent = usePlacesStore(state => state.addRecent);
  useEffect(() => {
    if (place?.id !== undefined) addRecent({ ...place, id: place.id });
  }, [place, addRecent]);

  if (id === undefined) {
    return (
      <div className="page">
        <ErrorState title={text.unknown} message={text.invalidLink} />
        <p className="text-center">
          <Link to="/search">{text.backToSearch}</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page__title">{place ? text.weatherIn(place.name) : text.heading}</h1>
      {place?.id !== undefined && (
        <div className="text-center">
          <FavoriteButton place={{ ...place, id: place.id }} />
        </div>
      )}
      {isPending && fetchStatus === 'paused' ? (
        <ErrorState title={t.common.offlineTitle} message={text.offline} />
      ) : isPending ? (
        <Spinner label={text.loading} />
      ) : isError ? (
        <ErrorState
          title={isNotFound ? text.notFound : text.loadFailed}
          message={isNotFound ? text.notFoundMessage : toUserMessage(error, t)}
          onRetry={() => void refetch()}
        />
      ) : (
        <WeatherView place={place} days={CITY_FORECAST_DAYS} detailed />
      )}
    </div>
  );
}
