import type { ReactElement } from 'react';
import { Link } from 'react-router';
import { usePlacesStore } from '../../store/placesStore';
import { formatPlaceSubtitle } from '../../lib/format';
import { Icon } from '../Icon/Icon';
import { useT } from '../../i18n';
import './SavedPlaces.scss';

/** Favorites (with reorder/remove) and recently viewed cities, shown on the Search page. */
export function SavedPlaces(): ReactElement | null {
  const favorites = usePlacesStore(state => state.favorites);
  const recents = usePlacesStore(state => state.recents);
  const removeFavorite = usePlacesStore(state => state.removeFavorite);
  const moveFavorite = usePlacesStore(state => state.moveFavorite);
  const clearRecents = usePlacesStore(state => state.clearRecents);
  const t = useT();

  if (favorites.length === 0 && recents.length === 0) return null;

  return (
    <div className="saved-places">
      {favorites.length > 0 && (
        <section className="saved-places__section" aria-labelledby="favorites-title">
          <h2 id="favorites-title" className="saved-places__title">
            {t.places.favorites}
          </h2>
          <ul className="saved-places__favorites">
            {favorites.map((place, index) => (
              <li key={place.id} className="saved-places__favorite">
                <Link to={`/search/${place.id}`} className="saved-places__link">
                  <span className="saved-places__name">{place.name}</span>
                  <span className="saved-places__meta">{formatPlaceSubtitle(place)}</span>
                </Link>
                <div className="saved-places__actions">
                  <button
                    type="button"
                    className="saved-places__icon-button"
                    aria-label={t.places.moveUp(place.name)}
                    aria-disabled={index === 0 || undefined}
                    onClick={() => moveFavorite(place.id, -1)}>
                    <Icon name="chevron-up" size={18} />
                  </button>
                  <button
                    type="button"
                    className="saved-places__icon-button"
                    aria-label={t.places.moveDown(place.name)}
                    aria-disabled={index === favorites.length - 1 || undefined}
                    onClick={() => moveFavorite(place.id, 1)}>
                    <Icon name="chevron-down" size={18} />
                  </button>
                  <button
                    type="button"
                    className="saved-places__icon-button"
                    aria-label={t.places.remove(place.name)}
                    onClick={() => removeFavorite(place.id)}>
                    <Icon name="close" size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recents.length > 0 && (
        <section className="saved-places__section" aria-labelledby="recents-title">
          <div className="saved-places__heading-row">
            <h2 id="recents-title" className="saved-places__title">
              {t.places.recent}
            </h2>
            <button type="button" className="saved-places__clear" onClick={clearRecents}>
              {t.places.clear}
            </button>
          </div>
          <ul className="saved-places__chips">
            {recents.map(place => (
              <li key={place.id}>
                <Link to={`/search/${place.id}`} className="saved-places__chip">
                  {place.name}
                  {place.country && <span className="visually-hidden">, {place.country}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Compact quick links to favorite cities (Home page). */
export function FavoriteLinks(): ReactElement | null {
  const favorites = usePlacesStore(state => state.favorites);
  const t = useT();
  if (favorites.length === 0) return null;

  return (
    <nav className="saved-places__quick" aria-label={t.places.favoriteCities}>
      <ul className="saved-places__chips">
        {favorites.map(place => (
          <li key={place.id}>
            <Link to={`/search/${place.id}`} className="saved-places__chip">
              <Icon name="star" size={16} className="saved-places__chip-star" />
              {place.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
