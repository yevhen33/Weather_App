import type { ReactElement } from 'react';
import './Spinner.scss';

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label = 'Loading…' }: SpinnerProps): ReactElement {
  return (
    <div className="spinner" role="status">
      <span className="spinner__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="spinner__label">{label}</span>
    </div>
  );
}
