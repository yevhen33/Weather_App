import type { ReactElement } from 'react';
import { PlaceSearch } from '../../components/PlaceSearch/PlaceSearch';
import { SavedPlaces } from '../../components/SavedPlaces/SavedPlaces';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useT } from '../../i18n';

export default function SearchPage(): ReactElement {
  const t = useT();
  usePageMeta(t.search.meta.title, t.search.meta.description);
  return (
    <div className="page">
      <h1 className="page__title">{t.search.title}</h1>
      <p className="page__lead">{t.search.lead}</p>
      <PlaceSearch />
      <SavedPlaces />
    </div>
  );
}
