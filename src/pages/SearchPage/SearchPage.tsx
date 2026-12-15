import type { ReactElement } from 'react';
import { PlaceSearch } from '../../components/PlaceSearch/PlaceSearch';

export default function SearchPage(): ReactElement {
  return (
    <div className="page">
      <h1 className="page__title">See the weather in any city in the world</h1>
      <p className="page__lead">
        Type at least two letters and pick a city to get a detailed 7-day forecast.
      </p>
      <PlaceSearch />
    </div>
  );
}
