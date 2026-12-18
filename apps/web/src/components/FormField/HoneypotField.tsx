import type { ReactElement, RefObject } from 'react';

interface HoneypotFieldProps {
  inputRef: RefObject<HTMLInputElement | null>;
}

/** Invisible to people and assistive tech; bots that fill in every field give themselves away. */
export function HoneypotField({ inputRef }: HoneypotFieldProps): ReactElement {
  return (
    <div className="visually-hidden" aria-hidden="true">
      <input ref={inputRef} type="text" name="website" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
