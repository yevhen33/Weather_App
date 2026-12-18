import * as z from 'zod/mini';
import { fetchJson, HttpError, InvalidResponseError } from './http';
import { forecastResponseSchema } from './schemas';
import { getForecast } from './openMeteo';
import { jsonResponse, mockFetch } from '../test/utils';
import { makeForecastResponse } from '../test/fixtures';

const schema = z.object({ name: z.string(), count: z.number() });
const URL = 'https://api.example.com/data';

afterEach(() => vi.unstubAllGlobals());

async function failure(promise: Promise<unknown>): Promise<unknown> {
  return promise.then(
    () => {
      throw new Error('Expected the request to fail');
    },
    (error: unknown) => error
  );
}

describe('fetchJson', () => {
  it('returns parsed data and strips unknown fields', async () => {
    mockFetch({ 'api.example.com': () => jsonResponse({ name: 'Kyiv', count: 1, extra: true }) });
    await expect(fetchJson(URL, () => schema)).resolves.toEqual({ name: 'Kyiv', count: 1 });
  });

  it('throws HttpError for non-2xx responses', async () => {
    mockFetch({ 'api.example.com': () => jsonResponse({}, 503) });
    const error = await failure(fetchJson(URL, () => schema));
    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(503);
  });

  it('rejects a payload with the wrong shape with a user-friendly message', async () => {
    mockFetch({ 'api.example.com': () => jsonResponse({ name: 42 }) });
    const error = await failure(fetchJson(URL, () => schema));
    expect(error).toBeInstanceOf(InvalidResponseError);
    expect((error as InvalidResponseError).message).toMatch(/unexpected data/i);
    expect((error as InvalidResponseError).detail).toMatch(/name|count/);
    expect((error as InvalidResponseError).url).toBe(URL);
  });

  it('rejects a body that is not JSON (e.g. a proxy HTML page)', async () => {
    mockFetch({ 'api.example.com': () => new Response('<html>Login</html>', { status: 200 }) });
    const error = await failure(fetchJson(URL, () => schema));
    expect(error).toBeInstanceOf(InvalidResponseError);
    expect((error as InvalidResponseError).detail).toMatch(/not valid JSON/);
  });

  it('turns an Open-Meteo error body into an InvalidResponseError with the reason', async () => {
    mockFetch({
      'api.example.com': () => jsonResponse({ error: true, reason: 'Latitude must be in range' })
    });
    const error = await failure(fetchJson(URL, () => schema));
    expect(error).toBeInstanceOf(InvalidResponseError);
    expect((error as InvalidResponseError).detail).toBe('Latitude must be in range');
  });
});

describe('forecast response validation', () => {
  it('accepts a real-shaped forecast with nulls and polar-night sunrise', () => {
    const data = makeForecastResponse(2);
    const withGaps = {
      ...data,
      current: { ...data.current, temperature_2m: null },
      daily: { ...data.daily, sunrise: [null, '2026-12-16T08:01'] }
    };
    expect(forecastResponseSchema.safeParse(withGaps).success).toBe(true);
  });

  it('fails getForecast cleanly when "daily" is missing', async () => {
    const withoutDaily: Partial<ReturnType<typeof makeForecastResponse>> = makeForecastResponse(2);
    delete withoutDaily.daily;
    mockFetch({ 'v1/forecast': () => jsonResponse(withoutDaily) });
    await expect(getForecast(50, 30, 2)).rejects.toBeInstanceOf(InvalidResponseError);
  });

  it('fails getForecast cleanly when a value has the wrong type', async () => {
    const data = makeForecastResponse(2);
    mockFetch({
      'v1/forecast': () =>
        jsonResponse({ ...data, daily: { ...data.daily, temperature_2m_max: ['hot', 'cold'] } })
    });
    await expect(getForecast(50, 30, 2)).rejects.toBeInstanceOf(InvalidResponseError);
  });
});
