import { useRef, useState } from 'react';
import { sendContact } from '../api/contact';
import type { ContactRequest } from '../lib/contactSchema';
import { reportError } from '../lib/monitoring';

export type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

type WithoutHoneypot<T> = T extends unknown ? Omit<T, 'website'> : never;

/** Sends a form to the author and tracks the result. `send` resolves to true when accepted. */
export function useContactForm() {
  const [status, setStatus] = useState<SendStatus>('idle');
  const honeypotRef = useRef<HTMLInputElement>(null);

  const send = async (submission: WithoutHoneypot<ContactRequest>): Promise<boolean> => {
    setStatus('sending');
    try {
      await sendContact({ ...submission, website: honeypotRef.current?.value ?? '' });
      setStatus('sent');
      return true;
    } catch (error) {
      reportError('Failed to send a contact form', error);
      setStatus('error');
      return false;
    }
  };

  return { status, send, honeypotRef };
}
