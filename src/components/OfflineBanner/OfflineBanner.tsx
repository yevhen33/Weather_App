import type { ReactElement } from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import './OfflineBanner.scss';

/** Always mounted so the live region exists before the connection drops. */
export function OfflineBanner(): ReactElement {
  const isOnline = useOnlineStatus();

  return (
    <div className="offline-banner" role="status" hidden={isOnline}>
      {!isOnline &&
        "You're offline. Showing the last loaded data; it will update when you're back online."}
    </div>
  );
}
