import type { ReactElement } from 'react';
import { useServiceWorkerUpdate } from './useServiceWorkerUpdate';
import { useT } from '../i18n';
import './UpdatePrompt.scss';

/** "Update available" toast shown when a new service worker is waiting to take over. */
export default function UpdatePrompt(): ReactElement | null {
  const { updateAvailable, applyUpdate, dismiss } = useServiceWorkerUpdate();
  const t = useT();
  if (!updateAvailable) return null;

  return (
    <div className="update-prompt" role="status">
      <p className="update-prompt__text">{t.updatePrompt.text}</p>
      <div className="update-prompt__actions">
        <button type="button" className="update-prompt__button" onClick={applyUpdate}>
          {t.updatePrompt.reload}
        </button>
        <button
          type="button"
          className="update-prompt__button update-prompt__button--secondary"
          onClick={dismiss}>
          {t.updatePrompt.later}
        </button>
      </div>
    </div>
  );
}
