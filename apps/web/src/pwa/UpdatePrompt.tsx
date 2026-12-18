import type { ReactElement } from 'react';
import { Button } from '@skyhood/ui';
import { useServiceWorkerUpdate } from './useServiceWorkerUpdate';
import { useT } from '../i18n';

/** "Update available" toast shown when a new service worker is waiting to take over. */
export default function UpdatePrompt(): ReactElement | null {
  const { updateAvailable, applyUpdate, dismiss } = useServiceWorkerUpdate();
  const t = useT();
  if (!updateAvailable) return null;

  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-120 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg border border-border bg-card p-4 text-text shadow-popover">
      <p className="font-medium">{t.updatePrompt.text}</p>
      <div className="flex gap-2">
        <Button onClick={applyUpdate}>{t.updatePrompt.reload}</Button>
        <Button variant="text" onClick={dismiss}>
          {t.updatePrompt.later}
        </Button>
      </div>
    </div>
  );
}
