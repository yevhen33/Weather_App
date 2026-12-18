// Vercel Function: important natural events from public sources in one list. The CDN answers most
// requests; the sources are asked at most once per CACHE_SECONDS. Sources and rules: issue #67.
// The `.js` extension is required: Vercel runs functions as ESM without bundling.
import * as z from 'zod/mini';
import type { Enso, NewsEvent, NewsResponse, NewsSource } from '../src/lib/newsSchema.js';

// Every earthquake of the last 30 days from M 6.5 or with an impact alert, and some smaller ones.
const USGS_URL =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/significant_month.geojson';
const EONET_URL = 'https://eonet.gsfc.nasa.gov/api/v3/events';
const WORLDVIEW_URL = 'https://worldview.earthdata.nasa.gov/';
const ENSO_URL =
  'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml';

const SOURCE_TIMEOUT_MS = 6000;
const CACHE_SECONDS = 15 * 60;
/** A missing source may be back soon. */
const PARTIAL_CACHE_SECONDS = 2 * 60;
const ERROR_CACHE_SECONDS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_EVENTS = 20;

const MIN_MAGNITUDE = 6.5;
const MAJOR_MAGNITUDE = 7;
const EARTHQUAKE_DAYS = 7;
const MAJOR_EARTHQUAKE_DAYS = 14;

/** Knots. Hurricane strength, and a major hurricane (category 3). */
const MIN_STORM_WIND = 64;
const MAJOR_STORM_WIND = 96;
const METRES_PER_SECOND_PER_KNOT = 1852 / 3600;
/** EONET closes a storm only 4–5 days after its last position, so that can't tell when it ended. */
const STORM_DAYS = 2;
const VOLCANO_DAYS = 14;
/** EONET sometimes has the same storm twice; names are used again only years later. */
const SAME_STORM_DAYS = 7;

const earthquakeSchema = z.object({
  id: z.string(),
  properties: z.object({
    type: z.string(),
    mag: z.nullable(z.number()),
    place: z.nullable(z.string()),
    time: z.number(),
    alert: z.nullable(z.string()),
    url: z.string().check(z.startsWith('https://'))
  }),
  geometry: z.object({ coordinates: z.tuple([z.number(), z.number()], z.number()) })
});

const eonetEventSchema = z.object({
  id: z.string().check(z.regex(/^EONET_\d+$/)),
  title: z.string(),
  categories: z.array(z.object({ id: z.string() })),
  sources: z.array(z.object({ id: z.string(), url: z.string() })),
  geometry: z
    .array(
      z.object({
        date: z.iso.datetime(),
        type: z.literal('Point'),
        coordinates: z.tuple([z.number(), z.number()]),
        magnitudeValue: z.nullish(z.number()),
        magnitudeUnit: z.nullish(z.string())
      })
    )
    .check(z.minLength(1))
});

const featuresSchema = z.object({ features: z.array(z.unknown()) });
const eventsSchema = z.object({ events: z.array(z.unknown()) });

type EonetEvent = z.infer<typeof eonetEventSchema>;
type Storm = Extract<NewsEvent, { type: 'storm' }>;

async function request(url: string | URL): Promise<Response> {
  const response = await fetch(url, { signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return response;
}

/** One odd record is skipped; if none fits, the format has changed and the source has failed. */
function parseEach<T>(records: unknown[], schema: z.ZodMiniType<T>, source: NewsSource): T[] {
  const results = records.map(record => schema.safeParse(record));
  const valid = results.flatMap(result => (result.success ? [result.data] : []));
  const skipped = records.length - valid.length;
  if (skipped > 0) {
    const reason = results.find(result => !result.success)?.error?.message;
    if (valid.length === 0) throw new Error(`Unknown format: ${reason}`);
    console.error(`News: skipped ${skipped} of ${records.length} records of ${source}`, reason);
  }
  return valid;
}

const isRecent = (time: number, days: number, now: number) => now - time <= days * DAY_MS;

export function toEarthquakes(body: unknown, now: number): NewsEvent[] {
  const { features } = featuresSchema.parse(body);
  return parseEach(features, earthquakeSchema, 'earthquakes').flatMap(
    ({ id, properties, geometry }): NewsEvent[] => {
      const { mag, alert, time, place, url, type } = properties;
      // The feed also has explosions and the like.
      if (type !== 'earthquake' || mag === null) return [];
      const isMajor = mag >= MAJOR_MAGNITUDE || alert === 'orange' || alert === 'red';
      const isImportant = isMajor || mag >= MIN_MAGNITUDE || alert === 'yellow';
      const days = isMajor ? MAJOR_EARTHQUAKE_DAYS : EARTHQUAKE_DAYS;
      if (!isImportant || !isRecent(time, days, now)) return [];
      const [longitude, latitude] = geometry.coordinates;
      return [
        {
          type: 'earthquake',
          id,
          isMajor,
          time: new Date(time).toISOString(),
          latitude,
          longitude,
          url,
          magnitude: mag,
          place: place ?? ''
        }
      ];
    }
  );
}

/** The storm's path on satellite images. The raw sources are plain-text files for sailors. */
function stormUrl(id: string, date: string): string {
  const day = date.slice(0, 10);
  return `${WORLDVIEW_URL}?t=${day}&e=${id},${day}`;
}

function toStorm({ id, title, geometry }: EonetEvent): Storm | null {
  const last = geometry.at(-1);
  const knots = Math.max(
    ...geometry.map(point => (point.magnitudeUnit === 'kts' ? (point.magnitudeValue ?? 0) : 0))
  );
  if (!last || knots < MIN_STORM_WIND) return null;
  const [longitude, latitude] = last.coordinates;
  return {
    type: 'storm',
    id,
    isMajor: knots >= MAJOR_STORM_WIND,
    time: last.date,
    latitude,
    longitude,
    url: stormUrl(id, last.date),
    // "Super Typhoon Ragasa": the kind depends on the ocean, the name is always the last part.
    name: title.replace(/^.*\b(?:Cyclone|Storm|Hurricane|Typhoon|Depression)\s+/i, ''),
    maxWind: Math.round(knots * METRES_PER_SECOND_PER_KNOT * 10) / 10
  };
}

function toVolcano({ id, title, geometry, sources }: EonetEvent): NewsEvent | null {
  const start = geometry[0];
  const url = sources.find(source => source.url.startsWith('https://'))?.url;
  if (!start || !url) return null;
  const [longitude, latitude] = start.coordinates;
  // "Karangtang Volcano, Indonesia"
  const [name = title, ...place] = title.split(', ');
  return {
    type: 'volcano',
    id,
    isMajor: false,
    time: start.date,
    latitude,
    longitude,
    url,
    name: name.replace(/ Volcano$/, ''),
    place: place.join(', ') || undefined
  };
}

/** Keeps the newest entry of each storm, with its strongest wind. */
function mergeStorms(storms: Storm[]): Storm[] {
  const merged: Storm[] = [];
  for (const storm of storms.toSorted((a, b) => b.time.localeCompare(a.time))) {
    const same = merged.find(
      ({ name, time }) =>
        name === storm.name && Date.parse(time) - Date.parse(storm.time) <= SAME_STORM_DAYS * DAY_MS
    );
    if (!same) merged.push({ ...storm });
    else {
      same.maxWind = Math.max(same.maxWind, storm.maxWind);
      same.isMajor ||= storm.isMajor;
    }
  }
  return merged;
}

export function toStormsAndVolcanoes(body: unknown, now: number): NewsEvent[] {
  const events = parseEach(eventsSchema.parse(body).events, eonetEventSchema, 'stormsAndVolcanoes');
  const ofCategory = (id: string) =>
    events.filter(event => event.categories.some(category => category.id === id));
  const storms = ofCategory('severeStorms').flatMap(event => toStorm(event) ?? []);
  const volcanoes = ofCategory('volcanoes').flatMap(event => toVolcano(event) ?? []);
  return [
    ...mergeStorms(storms).filter(({ time }) => isRecent(Date.parse(time), STORM_DAYS, now)),
    ...volcanoes.filter(({ time }) => isRecent(Date.parse(time), VOLCANO_DAYS, now))
  ];
}

/** Reads the status out of NOAA's monthly report, which exists only as a web page. */
export function toEnso(html: string): Enso {
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&ntilde;|&#241;/gi, 'n')
    .replaceAll('ñ', 'n')
    .replace(/&nbsp;|\s+/g, ' ')
    .replace(/ {2,}/g, ' ');
  const status = /ENSO Alert System Status: (.{0,120})/.exec(text)?.[1];
  const issued = /\b(\d{1,2} [A-Z][a-z]+ 20\d\d)\b/.exec(text)?.[1];
  const issuedTime = Date.parse(`${issued} UTC`);
  if (status === undefined || Number.isNaN(issuedTime)) throw new Error('No ENSO status found');
  const common = { issued: new Date(issuedTime).toISOString().slice(0, 10), url: ENSO_URL };

  // "Final El Nino Advisory / La Nina Watch": the first one has ended.
  const alerts = [...status.matchAll(/(Final )?(El Nino|La Nina) (Watch|Advisory)/g)];
  const alert = alerts.find(([, final]) => !final);
  if (alert) {
    return {
      ...common,
      phase: alert[2] === 'El Nino' ? 'elNino' : 'laNina',
      stage: alert[3] === 'Watch' ? 'watch' : 'active'
    };
  }
  if (alerts.length === 0 && !/^\s*Not Active/i.test(status)) {
    throw new Error(`Unknown ENSO status: ${status}`);
  }
  return { ...common, phase: 'neutral', stage: null };
}

async function fetchEarthquakes(now: number): Promise<NewsEvent[]> {
  return toEarthquakes(await (await request(USGS_URL)).json(), now);
}

async function fetchStormsAndVolcanoes(now: number): Promise<NewsEvent[]> {
  const url = new URL(EONET_URL);
  url.search = new URLSearchParams({
    category: 'severeStorms,volcanoes',
    status: 'all',
    days: String(VOLCANO_DAYS + SAME_STORM_DAYS)
  }).toString();
  return toStormsAndVolcanoes(await (await request(url)).json(), now);
}

async function fetchEnso(): Promise<Enso> {
  return toEnso(await (await request(ENSO_URL)).text());
}

function json(body: NewsResponse | { error: string }, status: number, cacheSeconds: number) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'public, max-age=30',
      // The CDN's own rule: an old list is answered at once while it's being renewed.
      'Vercel-CDN-Cache-Control': `max-age=${cacheSeconds}, stale-while-revalidate=${4 * cacheSeconds}`
    }
  });
}

export async function GET(request: Request): Promise<Response> {
  // There are no parameters. Each made-up one would be a new cache entry and reach the sources.
  if (new URL(request.url).search) return json({ error: 'unknown_parameter' }, 404, CACHE_SECONDS);

  const now = Date.now();
  const unavailable: NewsSource[] = [];
  const orMissing = <T, F>(source: NewsSource, data: Promise<T>, fallback: F): Promise<T | F> =>
    data.catch((error: unknown) => {
      console.error(`News source failed: ${source}`, error);
      unavailable.push(source);
      return fallback;
    });
  const [earthquakes, stormsAndVolcanoes, enso] = await Promise.all([
    orMissing('earthquakes', fetchEarthquakes(now), []),
    orMissing('stormsAndVolcanoes', fetchStormsAndVolcanoes(now), []),
    orMissing('enso', fetchEnso(), null)
  ]);
  if (unavailable.length === 3) return json({ error: 'unavailable' }, 502, ERROR_CACHE_SECONDS);

  const events = [...earthquakes, ...stormsAndVolcanoes]
    .sort((a, b) => Number(b.isMajor) - Number(a.isMajor) || b.time.localeCompare(a.time))
    .slice(0, MAX_EVENTS);
  return json(
    { updatedAt: new Date(now).toISOString(), events, enso, unavailable },
    200,
    unavailable.length > 0 ? PARTIAL_CACHE_SECONDS : CACHE_SECONDS
  );
}
