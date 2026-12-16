import type { ReactElement } from 'react';
import type { Place } from '../../api/types';
import { useForecast } from '../../hooks/queries';
import { CurrentWeatherCard } from '../CurrentWeatherCard/CurrentWeatherCard';
import { DailyForecastList } from '../DailyForecastList/DailyForecastList';
import { DayDetailsCard } from '../DayDetailsCard/DayDetailsCard';
import { HourlyForecast } from '../HourlyForecast/HourlyForecast';
import { AirQualityCard } from '../AirQualityCard/AirQualityCard';
import { hoursForDate, remainingDays, upcomingHours, UPCOMING_HOURS } from '../../lib/hourly';
import { localDateTimeInTimeZone } from '../../lib/format';
import { useNow } from '../../hooks/useNow';
import { Spinner } from '../Spinner/Spinner';
import { ErrorState } from '../ErrorState/ErrorState';
import { toUserMessage } from '../../lib/errorMessages';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import './WeatherView.scss';

interface WeatherViewProps {
  place: Place;
  days: number;
  /** Detailed cards for each day instead of the compact list. */
  detailed?: boolean;
}

export function WeatherView({ place, days, detailed = false }: WeatherViewProps): ReactElement {
  const { data, isPending, isError, error, refetch, isFetching, fetchStatus, dataUpdatedAt } =
    useForecast(place, days);
  const isOnline = useOnlineStatus();
  // Re-check every minute so "now" moves on while the page stays open.
  const now = useNow(60_000);

  if (isPending) {
    // Offline, React Query pauses the request instead of failing it.
    if (fetchStatus === 'paused') {
      return (
        <ErrorState
          title="You're offline"
          message="The forecast will load as soon as you're back online."
        />
      );
    }
    return <Spinner label="Loading forecast…" />;
  }
  // A failed background refresh keeps the last good data on screen; only a first-load
  // failure replaces it with an error.
  if (isError && data === undefined) {
    return (
      <ErrorState
        title="Could not load the forecast"
        message={toUserMessage(error)}
        onRetry={() => void refetch()}
      />
    );
  }

  // "Now" comes from the clock, not the fetch: cached data can be hours old. A clock behind
  // the data (wrong device time) falls back to the forecast's own current time.
  const clockNow = localDateTimeInTimeZone(now, data.timezone);
  const localNow = clockNow !== null && clockNow > data.current.time ? clockNow : data.current.time;
  const today = localNow.slice(0, 10);
  const daily = remainingDays(data.daily, today);

  return (
    <div className="weather-view">
      <CurrentWeatherCard
        place={place}
        current={data.current}
        timezone={data.timezone}
        updatedAt={dataUpdatedAt}
        isRefreshing={isFetching}
        refreshFailed={isError}
        isOffline={!isOnline}
        onRefresh={() => {
          if (!isFetching) void refetch();
        }}
      />
      <HourlyForecast
        hours={upcomingHours(data.hourly, localNow)}
        title={`Next ${UPCOMING_HOURS} hours`}
        startsNow
      />
      <AirQualityCard place={place} />
      {detailed ? (
        <section aria-labelledby="details-title">
          <h2 id="details-title" className="section-title">
            {daily.length}-day detailed forecast
          </h2>
          <div className="weather-view__details">
            {daily.map(day => (
              <DayDetailsCard
                key={day.date}
                day={day}
                today={today}
                hours={hoursForDate(data.hourly, day.date)}
              />
            ))}
          </div>
        </section>
      ) : (
        <DailyForecastList days={daily} today={today} />
      )}
    </div>
  );
}
