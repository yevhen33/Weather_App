import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { useNavigate } from 'react-router';
import { MIN_SEARCH_LENGTH } from '../../api/openMeteo';
import type { Place } from '../../api/types';
import { formatPlaceSubtitle } from '../../lib/format';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { usePlaceSearch, useRedetectLocation } from '../../hooks/queries';
import { Icon } from '../Icon/Icon';
import './PlaceSearch.scss';

const DEBOUNCE_MS = 300;

export function PlaceSearch(): ReactElement {
  const navigate = useNavigate();
  const redetectLocation = useRedetectLocation();
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebouncedValue(query, DEBOUNCE_MS);
  const isQueryLongEnough = debouncedQuery.trim().length >= MIN_SEARCH_LENGTH;
  const {
    data: results = [],
    isFetching,
    isError,
    isPlaceholderData,
    fetchStatus
  } = usePlaceSearch(debouncedQuery);
  const visibleResults = isQueryLongEnough ? results : [];
  // Results may still belong to an older query (debounce pending or keepPreviousData).
  const resultsMatchInput = debouncedQuery === query && !isPlaceholderData && !isFetching;
  const showPanel = isOpen && isQueryLongEnough;

  useEffect(() => {
    function handlePointerDown(event: PointerEvent): void {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const selectPlace = (place: Place) => {
    setIsOpen(false);
    navigate(`/search/${place.id}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (visibleResults.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex(i => (i + 1) % visibleResults.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex(i => (i <= 0 ? visibleResults.length - 1 : i - 1));
    } else if (event.key === 'Enter') {
      // An explicitly highlighted option is always what the user saw; the implicit
      // "first result" shortcut is only safe once results match the typed text.
      const place =
        visibleResults[activeIndex] ?? (resultsMatchInput ? visibleResults[0] : undefined);
      if (place) {
        event.preventDefault();
        selectPlace(place);
      }
    }
  };

  const optionId = (index: number) => `${listboxId}-option-${index}`;

  let status: string | null = null;
  if (showPanel) {
    if (fetchStatus === 'paused' && visibleResults.length === 0) {
      status = "You're offline. City search needs an internet connection.";
    } else if (isError) status = 'Search is unavailable right now. Please try again.';
    else if (isFetching && visibleResults.length === 0) status = 'Searching…';
    else if (visibleResults.length === 0)
      status = `No cities found for “${debouncedQuery.trim()}”.`;
  }

  return (
    <div className="place-search" ref={rootRef}>
      <label className="visually-hidden" htmlFor={`${listboxId}-input`}>
        Search for a city
      </label>
      <div className="place-search__field">
        <Icon name="search" size={20} className="place-search__icon" />
        <input
          id={`${listboxId}-input`}
          className="place-search__input"
          type="search"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          placeholder="Start typing a city, e.g. Lviv"
          aria-autocomplete="list"
          aria-expanded={showPanel && visibleResults.length > 0}
          aria-controls={listboxId}
          aria-activedescendant={showPanel && activeIndex >= 0 ? optionId(activeIndex) : undefined}
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setActiveIndex(-1);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="place-search__locate"
          onClick={() => {
            // Ask again even if an earlier attempt fell back to the default city.
            void redetectLocation();
            navigate('/');
          }}
          aria-label="Weather for my location"
          title="Weather for my location">
          <Icon name="location" size={20} />
        </button>
      </div>

      <ul
        id={listboxId}
        role="listbox"
        aria-label="Cities"
        className="place-search__list"
        hidden={!showPanel || visibleResults.length === 0}>
        {visibleResults.map((place, index) => (
          // Keyboard selection is handled on the input via aria-activedescendant (combobox pattern).
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={place.id}
            id={optionId(index)}
            role="option"
            aria-selected={index === activeIndex}
            className="place-search__option"
            onPointerDown={event => event.preventDefault()}
            onClick={() => selectPlace(place)}
            onMouseEnter={() => setActiveIndex(index)}>
            <Icon name="pin" size={20} className="place-search__option-icon" />
            <span>
              <span className="place-search__name">{place.name}</span>
              <span className="place-search__meta">{formatPlaceSubtitle(place)}</span>
            </span>
          </li>
        ))}
      </ul>

      <p className="place-search__status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
