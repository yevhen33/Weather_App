import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { Card, TEXT_LINK } from '@skyhood/ui';
import { usePageT } from '../../i18n/pages';
import type { EventAtDistance } from '../../lib/nearby';
import { EventItem } from '../NewsEvents/EventItem';

/** The card is a hint, not the list: the News page has the rest. */
const MAX_EVENTS = 2;

interface NearbyNewsProps {
  events: EventAtDistance[];
  /** The place in the address of the News page: "me" or the id of a city. */
  near: string;
  className?: string;
}

/** Important events close to the place on the weather screen. Loaded only when there are any. */
export default function NearbyNews({ events, near, className }: NearbyNewsProps): ReactElement {
  const text = usePageT().news;
  return (
    <Card
      title={text.nearbyTitle}
      note={
        <Link to={`/news?near=${near}`} className={TEXT_LINK}>
          {text.nearbyLink}
        </Link>
      }
      className={className}>
      <ul className="mt-2 -mb-3 divide-y divide-border">
        {events.slice(0, MAX_EVENTS).map(({ event, distance }) => (
          <EventItem key={event.id} event={event} distance={distance} />
        ))}
      </ul>
    </Card>
  );
}
