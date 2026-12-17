import type { ReactElement } from 'react';
import { useT } from '../../i18n';
import './Spinner.scss';

interface SpinnerProps {
  label?: string;
}

export function Spinner({ label }: SpinnerProps): ReactElement {
  const t = useT();
  return (
    <div className="spinner" role="status">
      <span className="spinner__dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </span>
      <span className="spinner__label">{label ?? t.common.loading}</span>
    </div>
  );
}
