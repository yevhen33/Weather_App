import type { ReactElement } from 'react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useT } from '../../i18n';
import { Notice } from '../Notice/Notice';

/** Always mounted so the live region exists before the connection drops. */
export function OfflineNotice({ className }: { className?: string }): ReactElement {
  const isOnline = useOnlineStatus();
  const t = useT();
  return (
    <div role="status" hidden={isOnline} className={className}>
      {!isOnline && (
        <Notice icon="info" title={t.offlineNotice.title} text={t.offlineNotice.text} />
      )}
    </div>
  );
}
