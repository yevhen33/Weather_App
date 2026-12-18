import type { ReactElement } from 'react';
import { classNames } from '@skyhood/ui';
import type { SendStatus } from '../../hooks/useContactForm';
import { usePageT } from '../../i18n/pages';
import { Icon } from '../Icon/Icon';

interface FormStatusProps {
  status: SendStatus;
  sentText: string;
}

/** What happened to the message. Always mounted, so that the change is announced. */
export function FormStatus({ status, sentText }: FormStatusProps): ReactElement {
  const t = usePageT();
  const failed = status === 'error';
  return (
    <div role="status" className="not-empty:mt-6">
      {status === 'sending' && <p className="text-sm text-text-muted">{t.forms.sending}</p>}
      {(status === 'sent' || failed) && (
        <div
          className={classNames(
            'flex gap-3 rounded-md border p-4',
            failed ? 'border-danger' : 'border-border'
          )}>
          <Icon
            name="mail"
            size={20}
            className={classNames('mt-0.5 shrink-0', failed ? 'text-danger' : 'text-good')}
          />
          <div className="grid gap-1">
            <p className="font-medium">{failed ? t.forms.sendFailed.title : sentText}</p>
            {failed && <p className="text-sm text-text-secondary">{t.forms.sendFailed.text}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
