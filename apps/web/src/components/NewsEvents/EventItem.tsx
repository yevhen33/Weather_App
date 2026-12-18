import type { ReactElement } from 'react';
import { classNames, FOCUS_RING } from '@skyhood/ui';
import { Icon } from '../../components/Icon/Icon';
import { useT, type Messages, type PageMessages } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import { formatNumber } from '../../lib/format';
import type { NewsEvent } from '../../lib/newsSchema';
import { oceanAt } from '../../lib/oceans';
import { formatDistance, formatWindSpeed, toMetresPerSecond } from '../../lib/units';
import { useUnits, type Units } from '../../store/unitsStore';
import { EventIcon } from './EventIcon';

/** Texts built from the data, so they are in the user's language; only place names are English. */
function eventTitle(event: NewsEvent, t: Messages, text: PageMessages['news']): string {
  switch (event.type) {
    case 'earthquake':
      return text.titles.earthquake(formatNumber(event.magnitude, 1, t));
    case 'storm':
      return text.titles.storm(event.name);
    case 'volcano':
      return text.titles.volcano(event.name);
  }
}

function EventPlace({ event, units }: { event: NewsEvent; units: Units }): ReactElement | null {
  const t = useT();
  const text = usePageT().news;
  if (event.type === 'storm') {
    const wind = Math.round(event.maxWind / toMetresPerSecond(1, units.windSpeed));
    const ocean = text.oceans[oceanAt(event.latitude, event.longitude)];
    return (
      <>
        {ocean},{' '}
        <span className="whitespace-nowrap">{text.maxWind(formatWindSpeed(wind, units, t))}</span>
      </>
    );
  }
  return event.place ? <span lang="en">{event.place}</span> : null;
}

function EventTime({ event }: { event: NewsEvent }): ReactElement {
  const t = useT();
  // The start of an eruption is known to the day, so a time zone must not move it.
  const options: Intl.DateTimeFormatOptions =
    event.type === 'volcano'
      ? { timeZone: 'UTC' }
      : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
  return (
    <time dateTime={event.time} className="whitespace-nowrap">
      {new Date(event.time).toLocaleString(t.locale, { day: 'numeric', month: 'long', ...options })}
    </time>
  );
}

interface EventItemProps {
  event: NewsEvent;
  /** From the chosen place, km. */
  distance?: number;
}

/** One event: what, where and when, with a link to its page at the source. */
export function EventItem({ event, distance }: EventItemProps): ReactElement {
  const t = useT();
  const text = usePageT().news;
  const units = useUnits();
  return (
    <li>
      <a
        href={event.url}
        target="_blank"
        rel="noreferrer"
        className={classNames(
          'group -mx-2 flex items-center gap-4 rounded-md px-2 py-4 transition-colors hover:bg-sunken',
          FOCUS_RING
        )}>
        <span
          className={classNames(
            'flex size-11 shrink-0 items-center justify-center rounded-full',
            event.isMajor ? 'bg-primary text-on-primary' : 'bg-sunken text-text-secondary'
          )}>
          <EventIcon type={event.type} />
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="min-w-0 font-medium wrap-break-word">
              {eventTitle(event, t, text)}
            </span>
            {event.isMajor && (
              <span className="rounded-full border border-border-strong px-2 text-xs leading-5 font-medium">
                {text.major}
              </span>
            )}
          </span>
          <span className="text-sm text-text-secondary">
            <EventPlace event={event} units={units} />
          </span>
          <span className="text-sm text-text-muted">
            <EventTime event={event} />
            {distance !== undefined && (
              <>
                {' · '}
                <span className="whitespace-nowrap">
                  {text.away(formatDistance(distance, units, t))}
                </span>
              </>
            )}
          </span>
          <span className="sr-only">{t.common.opensInNewTab}</span>
        </span>
        <Icon name="chevron" size={16} className="shrink-0 text-text-muted" />
      </a>
    </li>
  );
}
