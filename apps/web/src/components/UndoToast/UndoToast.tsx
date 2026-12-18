import { useEffect, type ReactElement } from 'react';
import { Button } from '@skyhood/ui';
import { useLanguage, useT } from '../../i18n';
import { usePlacesStore } from '../../store/placesStore';

const VISIBLE_MS = 10_000;

/** Offers to put a removed favorite back. Always mounted, so that the message is announced. */
export default function UndoToast(): ReactElement {
  const t = useT();
  const language = useLanguage();
  const lastRemoved = usePlacesStore(state => state.lastRemoved);
  const undoRemove = usePlacesStore(state => state.undoRemove);
  const dismissRemoved = usePlacesStore(state => state.dismissRemoved);

  useEffect(() => {
    if (!lastRemoved) return;
    const timer = setTimeout(dismissRemoved, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [lastRemoved, dismissRemoved]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-30 flex justify-center font-sans">
      {lastRemoved && (
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-border bg-card py-1 pr-2 pl-6 text-sm text-text shadow-popover transition motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
          <p>{t.places.removed((lastRemoved.place.names?.[language] ?? lastRemoved.place).name)}</p>
          <Button variant="text" onClick={undoRemove}>
            {t.places.undo}
          </Button>
        </div>
      )}
    </div>
  );
}
