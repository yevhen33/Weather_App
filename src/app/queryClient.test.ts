import { HttpError, InvalidResponseError } from '../api/http';
import { createQueryClient } from './queryClient';

function getRetry() {
  const retry = createQueryClient().getDefaultOptions().queries?.retry;
  if (typeof retry !== 'function') throw new Error('Expected a retry function');
  return retry;
}

describe('createQueryClient retry policy', () => {
  it('does not retry client errors', () => {
    expect(getRetry()(0, new HttpError(404, 'Not found'))).toBe(false);
  });

  it('does not retry malformed responses', () => {
    expect(getRetry()(0, new InvalidResponseError('https://x', 'bad'))).toBe(false);
  });

  it('retries server and network errors twice', () => {
    const retry = getRetry();
    expect(retry(0, new HttpError(503, 'Unavailable'))).toBe(true);
    expect(retry(1, new TypeError('Failed to fetch'))).toBe(true);
    expect(retry(2, new TypeError('Failed to fetch'))).toBe(false);
  });
});
