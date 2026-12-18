import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type SyntheticEvent
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from './Button.tsx';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Text of the button that closes the dialog. */
  closeLabel: string;
  children: ReactNode;
}

/**
 * A modal: a sheet at the bottom of a phone, a centered window from `sm` up.
 * The native <dialog> traps and returns focus and handles Escape, so there's no library that
 * would add <style> tags, which our CSP blocks.
 */
export function Dialog({ open, onClose, title, closeLabel, children }: DialogProps): ReactElement {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    // A cancelled file picker inside the dialog bubbles the same event.
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    onClose();
  };

  // Browsers may close the dialog without asking, for example on a second Escape.
  const handleClose = () => {
    if (open) onClose();
  };

  // The content fills the dialog, so a click that hits the dialog itself is on the backdrop.
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  // Next to the app, so it doesn't inherit the colors of the place it was opened from.
  return createPortal(
    // Escape is the keyboard way to do what a click on the backdrop does.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={handleClose}
      onClick={handleClick}
      className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-lg border-0 bg-card p-0 font-sans text-text transition duration-300 backdrop:bg-scrim motion-reduce:transition-none sm:inset-0 sm:m-auto sm:h-fit sm:max-w-120 sm:rounded-lg starting:open:translate-y-8 starting:open:opacity-0">
      {open && (
        <div className="grid grid-cols-1 gap-4 p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id={titleId} className="font-sans text-lg font-medium">
              {title}
            </h2>
            <Button variant="text" onClick={onClose}>
              {closeLabel}
            </Button>
          </div>
          {children}
        </div>
      )}
    </dialog>,
    document.body
  );
}
