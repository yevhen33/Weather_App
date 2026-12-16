import type * as z from 'zod/mini';
import { apiErrorBodySchema } from './schemas';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

/** The server answered, but not with the data we asked for (API change, proxy page, error body). */
export class InvalidResponseError extends Error {
  readonly url: string;
  readonly detail: string;

  constructor(url: string, detail: string, options?: ErrorOptions) {
    super('The weather service returned unexpected data. Please try again later.', options);
    this.name = 'InvalidResponseError';
    this.url = url;
    this.detail = detail;
  }
}

export async function fetchJson<T>(
  url: string,
  schema: z.ZodMiniType<T>,
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' } });

  if (!response.ok) {
    throw new HttpError(response.status, `Request failed with status ${response.status}`);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    throw new InvalidResponseError(url, 'Response body is not valid JSON', { cause: error });
  }

  const apiError = apiErrorBodySchema.safeParse(body);
  if (apiError.success) {
    throw new InvalidResponseError(url, apiError.data.reason ?? 'API reported an error');
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw new InvalidResponseError(url, parsed.error.message, { cause: parsed.error });
  }
  return parsed.data;
}

export function buildUrl(base: string, params: Record<string, string | number | boolean>): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url.toString();
}
