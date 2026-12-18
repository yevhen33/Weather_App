import { sendContact } from './contact';
import { HttpError, InvalidResponseError } from './http';
import { jsonResponse, mockFetch } from '../test/utils';

const IDEA = { kind: 'idea', name: 'Ann Lee', idea: 'Add a radar map', website: '' } as const;

describe('sendContact', () => {
  it('resolves only when the endpoint confirms the message', async () => {
    mockFetch({ '/api/contact': () => jsonResponse({ ok: true }) });
    await expect(sendContact(IDEA)).resolves.toBeUndefined();
  });

  it('rejects on an error status', async () => {
    mockFetch({ '/api/contact': () => jsonResponse({ error: 'send_failed' }, 502) });
    await expect(sendContact(IDEA)).rejects.toBeInstanceOf(HttpError);
  });

  it.each([
    ['an HTML page', () => new Response('<!doctype html>')],
    ['unexpected JSON', () => jsonResponse({ ok: false })]
  ])('does not treat %s as sent', async (_case, answer) => {
    mockFetch({ '/api/contact': answer });
    await expect(sendContact(IDEA)).rejects.toBeInstanceOf(InvalidResponseError);
  });
});
