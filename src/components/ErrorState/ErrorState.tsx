import type { ReactElement } from 'react';
import { Button } from '../Button/Button';
import { useT } from '../../i18n';
import './ErrorState.scss';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps): ReactElement {
  const t = useT();
  return (
    <div className="error-state card" role="alert">
      <h2 className="error-state__title">{title ?? t.common.somethingWentWrong}</h2>
      <p className="error-state__message">{message}</p>
      {onRetry && <Button onClick={onRetry}>{t.common.tryAgain}</Button>}
    </div>
  );
}
