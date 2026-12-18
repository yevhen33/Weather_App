import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode
} from 'react';
import { Button } from './Button.tsx';
import { classNames } from './classNames.ts';

interface PopoverProps {
  /** What the button shows. */
  trigger: ReactNode;
  /** Names the panel, and the button too unless `triggerLabel` is set. */
  label: string;
  triggerLabel?: string;
  align?: 'start' | 'end';
  children: ReactNode;
}

/** A button that opens a panel under it. Closes on Escape, an outside click or when focus leaves. */
export function Popover({
  trigger,
  label,
  triggerLabel = label,
  align = 'start',
  children
}: PopoverProps): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent): void {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !isOpen) return;
    // A dialog around the popover stays open.
    event.preventDefault();
    event.stopPropagation();
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    // No related target means the click landed on plain text, possibly inside the panel.
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  };

  return (
    // Escape is handled for the whole popover, wherever focus is inside it.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      ref={rootRef}
      className="relative inline-block"
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}>
      <Button
        ref={triggerRef}
        variant="secondary"
        aria-label={triggerLabel}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </Button>
      {isOpen && (
        <div
          id={panelId}
          role="group"
          aria-label={label}
          className={classNames(
            'absolute top-full z-10 mt-2 w-max max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-card p-6 font-sans text-text shadow-popover transition motion-reduce:transition-none starting:-translate-y-1 starting:opacity-0',
            align === 'end' ? 'right-0' : 'left-0'
          )}>
          {children}
        </div>
      )}
    </div>
  );
}
