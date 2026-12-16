import type { ReactElement } from 'react';
import type { Place } from '../../api/types';
import { useForecast } from '../../hooks/queries';
import { CurrentWeatherCard } from '../CurrentWeatherCard/CurrentWeatherCard';
import { DailyForecastList } from '../DailyForecastList/DailyForecastList';
import { DayDetailsCard } from '../DayDetailsCard/DayDetailsCard';
import { Spinner } from '../Spinner/Spinner';
import { ErrorState } from '../ErrorState/ErrorState';
import './WeatherView.scss';

interface WeatherViewProps {
  place: Place;
  days: number;
  /** Detailed cards for each day instead of the compact list. */
  detailed?: boolean;
}

export function WeatherView({ place, days, detailed = false }: WeatherViewProps): ReactElement {
  const { data, isPending, isError, error, refetch, isFetching, dataUpdatedAt } = useForecast(
    place,
    days
  );

  if (isPending) return <Spinner label="Loading forecast…" />;
  // A failed background refresh keeps the last good data on screen; only a first-load
  // failure replaces it with an error.
  if (isError && data === undefined) {
    return (
      <ErrorState
        title="Could not load the forecast"
        message={error.message}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <div className="weather-view">
      <CurrentWeatherCard
        place={place}
        current={data.current}
        timezone={data.timezone}
        updatedAt={dataUpdatedAt}
        isRefreshing={isFetching}
        refreshFailed={isError}
        onRefresh={() => {
          if (!isFetching) void refetch();
        }}
      />
      {detailed ? (
        <section aria-labelledby="details-title">
          <h2 id="details-title" className="section-title">
            {data.daily.length}-day detailed forecast
          </h2>
          <div className="weather-view__details">
            {data.daily.map((day, index) => (
              <DayDetailsCard key={day.date} day={day} index={index} />
            ))}
          </div>
        </section>
      ) : (
        <DailyForecastList days={data.daily} />
      )}
    </div>
  );
}
