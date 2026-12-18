import type { ReactElement } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CARD, classNames, FOCUS_RING } from '@skyhood/ui';
import { ErrorState } from '../../components/ErrorState/ErrorState';
import { Notice } from '../../components/Notice/Notice';
import { TextPage } from '../../components/TextPage/TextPage';
import { useNews } from '../../hooks/useNews';
import { useNow } from '../../hooks/useNow';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT } from '../../i18n';
import { usePageT } from '../../i18n/pages';
import { formatTimeAgo } from '../../lib/format';
import type { NewsEvent, NewsResponse, NewsSource } from '../../lib/newsSchema';
import { EnsoCard } from './EnsoCard';
import { EventItem } from './EventItem';

type EventType = NewsEvent['type'];

const TYPES = ['earthquake', 'storm', 'volcano'] as const satisfies readonly EventType[];

const SOURCE_OF: Record<EventType, NewsSource> = {
  earthquake: 'earthquakes',
  storm: 'stormsAndVolcanoes',
  volcano: 'stormsAndVolcanoes'
};

/** Links rather than buttons: the filter is part of the address, so it can be shared. */
function Filter({ active }: { active: EventType | undefined }): ReactElement {
  const text = usePageT().news;
  return (
    <nav
      aria-label={text.filterLabel}
      // Room for the focus rings, which the scroll container would cut off.
      className="-mx-4 -my-1 overflow-x-auto px-4 py-1 font-sans [scrollbar-width:none]">
      <ul className="flex gap-2">
        {[undefined, ...TYPES].map(type => (
          <li key={type ?? 'all'} className="shrink-0">
            <Link
              to={type ? `/news?type=${type}` : '/news'}
              replace
              preventScrollReset
              aria-current={type === active ? 'page' : undefined}
              className={classNames(
                'flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors md:min-h-10',
                type === active
                  ? 'border-transparent bg-primary text-on-primary'
                  : 'border-border bg-card text-text hover:bg-sunken',
                FOCUS_RING
              )}>
              {text.filters[type ?? 'all']}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function EventsSkeleton(): ReactElement {
  const text = usePageT().news;
  return (
    <div className={classNames(CARD, 'px-5 py-2 md:px-6')} data-loading>
      <p role="status" className="sr-only">
        {text.loading}
      </p>
      <div aria-hidden="true">
        {[0, 1, 2, 3, 4].map(index => (
          <div key={index} className="flex h-25 items-center gap-4">
            <span className="size-11 shrink-0 rounded-full bg-track" />
            <span className="grid flex-1 gap-2">
              <span className="h-4 w-3/5 rounded-full bg-track" />
              <span className="h-3.5 w-2/5 rounded-full bg-track" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface EventsProps {
  news: NewsResponse;
  type: EventType | undefined;
}

function Events({ news, type }: EventsProps): ReactElement {
  const t = useT();
  const text = usePageT().news;
  const now = useNow(60_000);
  const events = news.events.filter(event => !type || event.type === type);
  const missing = news.unavailable.filter(source =>
    type ? source === SOURCE_OF[type] : source !== 'enso'
  );
  return (
    <>
      {missing.length > 0 && (
        <Notice
          icon="info"
          title={text.missingTitle}
          text={missing.map(source => text.missing[source]).join(' ')}
        />
      )}
      {events.length > 0 ? (
        <ul className={classNames(CARD, 'divide-y divide-border px-5 md:px-6')}>
          {events.map(event => (
            <EventItem key={event.id} event={event} />
          ))}
        </ul>
      ) : (
        // With a source missing, nobody knows whether there are any.
        missing.length === 0 && (
          <p className={classNames(CARD, 'p-6 text-center text-text-secondary')}>
            {text.none[type ?? 'all']}
          </p>
        )
      )}
      <p className="text-sm text-text-muted">
        {text.updated(formatTimeAgo(Date.parse(news.updatedAt), now.getTime(), t))}
      </p>
    </>
  );
}

export default function NewsPage(): ReactElement {
  const t = useT();
  const text = usePageT().news;
  usePageMeta(text.meta.title, text.meta.description);
  const [params] = useSearchParams();
  const type = TYPES.find(option => option === params.get('type'));
  const { data: news, isError, refetch, fetchStatus } = useNews();

  let content = <EventsSkeleton />;
  if (news) content = <Events news={news} type={type} />;
  else if (isError) {
    content = (
      <ErrorState
        title={text.failedTitle}
        message={text.failedText}
        onRetry={() => void refetch()}
      />
    );
  } else if (fetchStatus === 'paused') {
    content = <ErrorState title={t.common.offlineTitle} message={text.offline} />;
  }

  return (
    <TextPage title={text.title} lead={text.lead}>
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_25rem]">
        <section aria-label={text.eventsLabel} className="grid grid-cols-1 gap-4">
          <Filter active={type} />
          {content}
        </section>
        <div className="grid grid-cols-1 gap-6">
          {news?.enso && <EnsoCard enso={news.enso} />}
          <div className="grid gap-2 text-sm text-text-muted">
            <p>{text.notWarning}</p>
            <p>{text.sources}</p>
          </div>
        </div>
      </div>
    </TextPage>
  );
}
