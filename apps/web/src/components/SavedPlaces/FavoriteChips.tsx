import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { classNames, FOCUS_RING } from '@skyhood/ui';
import { useCityTemperatures } from '../../hooks/queries';
import { useT } from '../../i18n';
import { formatTemperature } from '../../lib/format';
import { usePlacesStore } from '../../store/placesStore';

interface FavoriteChipsProps {
  /** The city on the screen. */
  activeId?: number;
}

/** Quick links to favorite cities with their temperatures, in one scrollable row. */
export function FavoriteChips({ activeId }: FavoriteChipsProps): ReactElement | null {
  const favorites = usePlacesStore(state => state.favorites);
  const temperatures = useCityTemperatures(favorites);
  const t = useT();
  if (favorites.length === 0) return null;

  return (
    <nav
      aria-label={t.places.favoriteCities}
      // Room for the focus rings, which the scroll container would cut off.
      className="-mx-4 -my-1 overflow-x-auto px-4 py-1 font-sans [scrollbar-width:none] max-md:group-has-data-sky/layout:on-sky">
      <ul className="flex gap-2">
        {favorites.map(place => {
          const isActive = place.id === activeId;
          const temperature = temperatures.get(place.id);
          return (
            <li key={place.id} className="shrink-0">
              <Link
                to={`/search/${place.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={classNames(
                  'flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors md:min-h-10',
                  isActive
                    ? 'border-transparent bg-primary text-on-primary'
                    : 'border-border bg-card text-text hover:bg-sunken',
                  FOCUS_RING
                )}>
                {place.name}{' '}
                {temperature !== undefined && (
                  <span className={classNames('font-normal', !isActive && 'text-text-muted')}>
                    {formatTemperature(temperature)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
