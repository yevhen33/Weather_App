import type { ReactElement } from 'react';
import { Link, useParams } from 'react-router';
import { usePlace } from '../../hooks/queries';
import { usePageTitle } from '../../hooks/usePageTitle';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import { ErrorState } from '../../components/ErrorState/ErrorState';
import { HttpError, InvalidResponseError } from '../../api/http';
import { toUserMessage } from '../../lib/errorMessages';

export const CITY_FORECAST_DAYS = 7;

function parseId(raw: string | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined;
  return Number(raw);
}

export default function CityPage(): ReactElement {
  const id = parseId(useParams().id);
  const { data: place, isPending, isError, error, refetch, fetchStatus } = usePlace(id);
  // A bad or unknown id comes back as a 4xx or an error body; anything else is a connection problem.
  const isNotFound =
    error instanceof InvalidResponseError ||
    (error instanceof HttpError && error.status >= 400 && error.status < 500);
  let pageTitle = 'City forecast';
  if (id === undefined || isNotFound) pageTitle = 'City not found';
  else if (place) pageTitle = `Weather in ${place.name}`;
  usePageTitle(pageTitle);

  if (id === undefined) {
    return (
      <div className="page">
        <ErrorState title="Unknown city" message="This link does not point to a valid city." />
        <p className="text-center">
          <Link to="/search">Back to search</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page__title">{place ? `Weather in ${place.name}` : 'Weather forecast'}</h1>
      {isPending && fetchStatus === 'paused' ? (
        <ErrorState
          title="You're offline"
          message="This city will load as soon as you're back online."
        />
      ) : isPending ? (
        <Spinner label="Loading city…" />
      ) : isError ? (
        <ErrorState
          title={isNotFound ? 'City not found' : 'Could not load this city'}
          message={
            isNotFound
              ? "We couldn't find this city. Check the link or search again."
              : toUserMessage(error)
          }
          onRetry={() => void refetch()}
        />
      ) : (
        <WeatherView place={place} days={CITY_FORECAST_DAYS} detailed />
      )}
    </div>
  );
}
