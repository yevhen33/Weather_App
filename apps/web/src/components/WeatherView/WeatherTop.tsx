import type { ReactElement, ReactNode } from 'react';
import { FavoriteChips } from '../SavedPlaces/FavoriteChips';
import { OfflineNotice } from '../OfflineNotice/OfflineNotice';

interface WeatherTopProps {
  /** The city on the screen. */
  activeId?: number;
  /** A message about this page, above the favorite cities. */
  notice?: ReactNode;
  className?: string;
}

/** Messages and favorite cities: the same in every state of the weather screen. */
export function WeatherTop({ activeId, notice, className }: WeatherTopProps): ReactElement {
  return (
    <div className={className}>
      <div className="grid grid-cols-1 gap-4 md:gap-6">
        <OfflineNotice />
        {notice}
        <FavoriteChips activeId={activeId} />
      </div>
    </div>
  );
}
