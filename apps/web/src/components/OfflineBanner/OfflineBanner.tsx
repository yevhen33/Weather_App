import type { ReactElement } from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useT } from '../../i18n';
import './OfflineBanner.scss';

/** Always mounted so the live region exists before the connection drops. */
export function OfflineBanner(): ReactElement {
  const isOnline = useOnlineStatus();
  const t = useT();

  return (
    <div className="offline-banner" role="status" hidden={isOnline}>
      {!isOnline && t.offlineBanner}
    </div>
  );
}
