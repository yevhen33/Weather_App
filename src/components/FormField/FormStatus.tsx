import type { ReactElement } from 'react';
import type { SendStatus } from '../../hooks/useContactForm';
import { useT } from '../../i18n';

interface FormStatusProps {
  status: SendStatus;
  sentText: string;
}

export function FormStatus({ status, sentText }: FormStatusProps): ReactElement {
  const t = useT();
  return (
    <p
      className={`form__status form__status--${status === 'error' ? 'error' : 'success'}`}
      role="status">
      {status === 'sending' && t.forms.sending}
      {status === 'sent' && sentText}
      {status === 'error' && t.forms.sendFailed}
    </p>
  );
}
