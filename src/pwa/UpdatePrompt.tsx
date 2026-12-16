import type { ReactElement } from 'react';
import { useServiceWorkerUpdate } from './useServiceWorkerUpdate';
import './UpdatePrompt.scss';

/** "Update available" toast shown when a new service worker is waiting to take over. */
export function UpdatePrompt(): ReactElement | null {
  const { updateAvailable, applyUpdate, dismiss } = useServiceWorkerUpdate();
  if (!updateAvailable) return null;

  return (
    <div className="update-prompt" role="status">
      <p className="update-prompt__text">A new version of the app is available.</p>
      <div className="update-prompt__actions">
        <button type="button" className="update-prompt__button" onClick={applyUpdate}>
          Reload
        </button>
        <button
          type="button"
          className="update-prompt__button update-prompt__button--secondary"
          onClick={dismiss}>
          Later
        </button>
      </div>
    </div>
  );
}
