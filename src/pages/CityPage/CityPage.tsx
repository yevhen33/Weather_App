import type { ReactElement } from 'react';
import { Link, useParams } from 'react-router';
import { usePlace } from '../../hooks/queries';
import { usePageTitle } from '../../hooks/usePageTitle';
import { WeatherView } from '../../components/WeatherView/WeatherView';
import { Spinner } from '../../components/Spinner/Spinner';
import { ErrorState } from '../../components/ErrorState/ErrorState';

export const CITY_FORECAST_DAYS = 7;

function parseId(raw: string | undefined): number | undefined {
  if (!raw || !/^\d+$/.test(raw)) return undefined;
  return Number(raw);
}

export default function CityPage(): ReactElement {
  const id = parseId(useParams().id);
  const { data: place, isPending, isError, refetch } = usePlace(id);
  let pageTitle = 'City forecast';
  if (id === undefined || isError) pageTitle = 'City not found';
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
      {isPending ? (
        <Spinner label="Loading city…" />
      ) : isError ? (
        <ErrorState
          title="City not found"
          message="We couldn't load this city. Check the link or search again."
          onRetry={() => void refetch()}
        />
      ) : (
        <WeatherView place={place} days={CITY_FORECAST_DAYS} detailed />
      )}
    </div>
  );
}
