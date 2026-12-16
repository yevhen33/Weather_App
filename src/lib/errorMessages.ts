import { HttpError, InvalidResponseError } from '../api/http';

export const GENERIC_ERROR_MESSAGE = 'Something unexpected happened. Please try again.';

function isNetworkFailure(error: unknown): boolean {
  // fetch() rejects with a TypeError when the request never reaches the server.
  return error instanceof TypeError || (typeof navigator !== 'undefined' && !navigator.onLine);
}

/** A message that is safe and useful to show to users; never raw status codes or JS errors. */
export function toUserMessage(error: unknown): string {
  if (error instanceof InvalidResponseError) return error.message;
  if (error instanceof HttpError) {
    if (error.status === 429) {
      return 'The weather service is busy right now. Please wait a minute and try again.';
    }
    if (error.status >= 500) {
      return 'The weather service is temporarily unavailable. Please try again later.';
    }
    return 'The weather service could not handle this request.';
  }
  if (isNetworkFailure(error)) {
    return 'Could not reach the weather service. Check your internet connection and try again.';
  }
  return GENERIC_ERROR_MESSAGE;
}
