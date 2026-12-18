import { lazy, Suspense, type ReactElement } from 'react';
import type { Place } from '../../api/types';
import { useForecast } from '../../hooks/queries';
import { CurrentWeatherCard } from '../CurrentWeatherCard/CurrentWeatherCard';
import { DailyForecastList } from '../DailyForecastList/DailyForecastList';
import { HourlyForecast } from '../HourlyForecast/HourlyForecast';
import { AirQualityCard } from '../AirQualityCard/AirQualityCard';
import { hoursForDate, remainingDays, upcomingHours, UPCOMING_HOURS } from '../../lib/hourly';
import { localDateTimeInTimeZone } from '../../lib/format';
import { useNow } from '../../hooks/useNow';
import { Spinner } from '../Spinner/Spinner';
import { ErrorState } from '../ErrorState/ErrorState';
import { toUserMessage } from '../../lib/errorMessages';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useT } from '../../i18n';
import './WeatherView.scss';

// Only the city page shows it, so Home doesn't download it.
const DayDetailsCard = lazy(() =>
  import('../DayDetailsCard/DayDetailsCard').then(module => ({ default: module.DayDetailsCard }))
);

interface WeatherViewProps {
  place: Place;
  days: number;
  /** Detailed cards for each day instead of the compact list. */
  detailed?: boolean;
}

export function WeatherView({ place, days, detailed = false }: WeatherViewProps): ReactElement {
  const t = useT();
  const { data, isPending, isError, error, refetch, isFetching, fetchStatus, dataUpdatedAt } =
    useForecast(place, days);
  const isOnline = useOnlineStatus();
  // Re-check every minute so "now" moves on while the page stays open.
  const now = useNow(60_000);

  if (isPending) {
    // Offline, React Query pauses the request instead of failing it.
    if (fetchStatus === 'paused') {
      return <ErrorState title={t.common.offlineTitle} message={t.forecast.offline} />;
    }
    return <Spinner label={t.forecast.loading} />;
  }
  // A failed background refresh keeps the last good data on screen; only a first-load
  // failure replaces it with an error.
  if (isError && data === undefined) {
    return (
      <ErrorState
        title={t.forecast.loadFailed}
        message={toUserMessage(error, t)}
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
        title={t.hourly.upcomingTitle(UPCOMING_HOURS)}
        startsNow
      />
      <AirQualityCard place={place} />
      {detailed ? (
        <section aria-labelledby="details-title">
          <h2 id="details-title" className="section-title">
            {t.daily.detailedTitle(daily.length)}
          </h2>
          <div className="weather-view__details">
            <Suspense fallback={<Spinner />}>
              {daily.map(day => (
                <DayDetailsCard
                  key={day.date}
                  day={day}
                  today={today}
                  hours={hoursForDate(data.hourly, day.date)}
                />
              ))}
            </Suspense>
          </div>
        </section>
      ) : (
        <DailyForecastList days={daily} today={today} />
      )}
    </div>
  );
}
