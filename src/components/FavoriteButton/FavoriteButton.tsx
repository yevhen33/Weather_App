import type { ReactElement } from 'react';
import { useIsFavorite, usePlacesStore, type SavedPlace } from '../../store/placesStore';
import { Icon } from '../Icon/Icon';
import './FavoriteButton.scss';

interface FavoriteButtonProps {
  place: SavedPlace;
}

/** Toggle button: the label stays the same and aria-pressed carries the state. */
export function FavoriteButton({ place }: FavoriteButtonProps): ReactElement {
  const isFavorite = useIsFavorite(place.id);
  const toggleFavorite = usePlacesStore(state => state.toggleFavorite);

  return (
    <button
      type="button"
      className="favorite-button"
      aria-pressed={isFavorite}
      onClick={() => toggleFavorite(place)}>
      <Icon name="star" size={18} className="favorite-button__icon" />
      Favorite
    </button>
  );
}
