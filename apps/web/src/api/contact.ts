import type { ContactRequest } from '../lib/contactSchema';
import { HttpError, InvalidResponseError } from './http';

export const CONTACT_URL = '/api/contact';
// Longer than the function's own limit for the email provider, so its answer arrives first.
const TIMEOUT_MS = 15_000;

/** Resolves only once the email provider has accepted the message. */
export async function sendContact(submission: ContactRequest): Promise<void> {
  const response = await fetch(CONTACT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(submission),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (!response.ok) {
    throw new HttpError(response.status, `Sending failed with status ${response.status}`);
  }
  // A proxy or captive portal can answer 200 with its own page: that isn't "sent".
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== 'object' || body === null || !('ok' in body) || body.ok !== true) {
    throw new InvalidResponseError(CONTACT_URL, 'Contact endpoint did not confirm the message');
  }
}
