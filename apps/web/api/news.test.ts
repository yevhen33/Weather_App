import { newsResponseSchema, type NewsResponse } from '../src/lib/newsSchema';
import { GET, toEarthquakes, toEnso, toStormsAndVolcanoes } from './news';

const NOW = Date.parse('2026-12-18T18:00:00Z');
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

interface QuakeOptions {
  mag?: number | null;
  alert?: string | null;
  daysAgo?: number;
  type?: string;
}

function quake(id: string, options: QuakeOptions = {}) {
  const { mag = 6.5, alert = 'green', daysAgo = 1, type = 'earthquake' } = options;
  return {
    id,
    properties: {
      type,
      mag,
      place: 'Vanuatu region',
      time: NOW - daysAgo * DAY,
      alert,
      url: `https://earthquake.usgs.gov/earthquakes/eventpage/${id}`
    },
    geometry: { type: 'Point', coordinates: [167.5, -15.2, 10] }
  };
}

const iso = (hoursAgo: number) => new Date(NOW - hoursAgo * HOUR).toISOString();

function storm(id: number, title: string, hoursAgo: number, ...winds: number[]) {
  return {
    id: `EONET_${id}`,
    title,
    closed: null,
    categories: [{ id: 'severeStorms' }],
    sources: [{ id: 'JTWC', url: 'https://www.metoc.navy.mil/jtwc/products/sh0727.tcw' }],
    geometry: winds.map((magnitudeValue, index) => ({
      date: iso(hoursAgo + (winds.length - 1 - index) * 6),
      type: 'Point',
      coordinates: [-165.7 + index, -10.5],
      magnitudeValue,
      magnitudeUnit: 'kts'
    }))
  };
}

function volcano(id: number, title: string, daysAgo: number) {
  return {
    id: `EONET_${id}`,
    title,
    categories: [{ id: 'volcanoes' }],
    sources: [{ id: 'SIVolcano', url: 'https://volcano.si.edu/volcano.cfm?vn=267020' }],
    geometry: [
      {
        date: iso(daysAgo * 24),
        type: 'Point',
        coordinates: [125.4, 2.78],
        magnitudeValue: null,
        magnitudeUnit: null
      }
    ]
  };
}

// The markup around the status is as untidy on the real page.
const ensoPage = (status: string, date = '10 December 2026') => `
  <td align="center"><font size="4">\n\t\t${date}\t\t</font></td>
  <p align="center"><strong>ENSO Alert System Status: </font>
  <a href="./enso-alert-readme.shtml"><font size="2">
  <span style="color:red">${status}</span>
  </strong></font></a></p>
  <p>During November, El Ni&ntilde;o continued to strengthen.</p>`;

describe('toEarthquakes', () => {
  const ids = (...features: unknown[]) =>
    toEarthquakes({ features }, NOW).map(({ id, isMajor }) => (isMajor ? `${id}!` : id));

  it('keeps strong earthquakes and those with an impact alert', () => {
    expect(
      ids(
        quake('strong', { mag: 6.5 }),
        quake('weaker', { mag: 6.4 }),
        quake('harmful', { mag: 5.4, alert: 'yellow' }),
        quake('major', { mag: 7 }),
        quake('deadly', { mag: 5.9, alert: 'orange' }),
        quake('noAlert', { mag: 6, alert: null })
      )
    ).toEqual(['strong', 'harmful', 'major!', 'deadly!']);
  });

  it('keeps them for a week, major ones for two', () => {
    expect(
      ids(
        quake('a', { daysAgo: 7 }),
        quake('b', { daysAgo: 7.1 }),
        quake('c', { mag: 7.5, daysAgo: 14 }),
        quake('d', { mag: 7.5, daysAgo: 14.1 })
      )
    ).toEqual(['a', 'c!']);
  });

  it('leaves out explosions and records without a magnitude', () => {
    expect(ids(quake('a', { type: 'explosion' }), quake('b', { mag: null }))).toEqual([]);
  });

  it('skips a malformed record, but fails when none is readable', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(ids(quake('a'), { id: 5 })).toEqual(['a']);
    expect(log).toHaveBeenCalledOnce();
    expect(() => ids({ id: 5 })).toThrow(/Unknown format/);
    expect(() => toEarthquakes({ items: [] }, NOW)).toThrow();
    expect(ids()).toEqual([]);
  });
});

describe('toStormsAndVolcanoes', () => {
  const convert = (...events: unknown[]) => toStormsAndVolcanoes({ events }, NOW);

  it('describes a storm by its last position and its strongest wind', () => {
    const [event] = convert(storm(1, 'Super Typhoon Ragasa', 12, 50, 130, 90));
    expect(event).toEqual({
      type: 'storm',
      id: 'EONET_1',
      isMajor: true,
      name: 'Ragasa',
      time: iso(12),
      latitude: -10.5,
      longitude: -163.7,
      maxWind: 66.9,
      url: 'https://worldview.earthdata.nasa.gov/?t=2026-12-18&e=EONET_1,2026-12-18'
    });
  });

  it('keeps storms of hurricane strength until two days after the last position', () => {
    const events = convert(
      storm(1, 'Hurricane A', 48, 64),
      storm(2, 'Hurricane B', 49, 100),
      storm(3, 'Tropical Storm C', 1, 63),
      storm(4, 'Cyclone D', 1, 95),
      storm(5, 'Subtropical Storm E', 1, 96)
    );
    expect(events.map(event => [event.id, event.isMajor]).toSorted()).toEqual([
      ['EONET_1', false],
      ['EONET_4', false],
      ['EONET_5', true]
    ]);
  });

  it('merges two entries of one storm, but not storms months apart', () => {
    const events = convert(
      storm(1, 'Tropical Cyclone Xavier', 5 * 24, 130),
      storm(2, 'Tropical Cyclone Xavier', 6, 70)
    );
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ id: 'EONET_2', isMajor: true, maxWind: 66.9 });

    const apart = convert(
      storm(1, 'Tropical Cyclone Xavier', 9 * 24, 130),
      storm(2, 'Tropical Cyclone Xavier', 6, 70)
    );
    expect(apart[0]).toMatchObject({ id: 'EONET_2', isMajor: false });
  });

  it('splits the name of a volcano from its country', () => {
    const events = convert(
      volcano(1, 'Karangtang Volcano, Indonesia', 14),
      volcano(2, 'Piton de la Fournaise, Reunion (France)', 1),
      volcano(3, 'Etna Volcano', 1),
      volcano(4, 'Old Volcano, Peru', 15)
    );
    expect(events).toMatchObject([
      { name: 'Karangtang', place: 'Indonesia', url: expect.stringContaining('volcano.si.edu') },
      { name: 'Piton de la Fournaise', place: 'Reunion (France)' },
      { name: 'Etna', place: undefined }
    ]);
  });
});

describe('toEnso', () => {
  it.each([
    ['El Ni&ntilde;o Advisory', 'elNino', 'active'],
    ['El Niño Watch', 'elNino', 'watch'],
    ['La Ni&ntilde;a Advisory', 'laNina', 'active'],
    ['Final El Ni&ntilde;o Advisory / La Ni&ntilde;a Watch', 'laNina', 'watch'],
    ['Final La Ni&ntilde;a Advisory', 'neutral', null],
    ['Not Active', 'neutral', null]
  ])('reads "%s"', (status, phase, stage) => {
    expect(toEnso(ensoPage(status))).toMatchObject({ phase, stage, issued: '2026-12-10' });
  });

  it('fails when the page has changed', () => {
    expect(() => toEnso('<html>Moved</html>')).toThrow('No ENSO status');
    expect(() => toEnso(ensoPage('Something new'))).toThrow('Unknown ENSO status');
    expect(() => toEnso(ensoPage('Not Active', 'soon'))).toThrow('No ENSO status');
  });
});

describe('GET /api/news', () => {
  const ok = {
    usgs: () => Response.json({ features: [quake('small', { daysAgo: 0.1 })] }),
    eonet: () =>
      Response.json({ events: [storm(1, 'Hurricane A', 20, 100), volcano(2, 'Etna, Italy', 2)] }),
    noaa: () => new Response(ensoPage('El Ni&ntilde;o Advisory'))
  };

  function mockSources(changes: Partial<Record<keyof typeof ok, () => Response>> = {}) {
    const sources = { ...ok, ...changes };
    const fetchMock = vi.fn(async (input: string | URL) => {
      const { host } = new URL(input);
      if (host.startsWith('earthquake')) return sources.usgs();
      return host.startsWith('eonet') ? sources.eonet() : sources.noaa();
    });
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  }

  const get = (search = '') => GET(new Request(`https://weather.example/api/news${search}`));
  const down = () => new Response('down', { status: 503 });

  beforeEach(() => {
    vi.setSystemTime(NOW);
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => vi.unstubAllGlobals());

  it('returns major events first, then the newest, and lets the CDN keep them', async () => {
    mockSources();
    const response = await get();
    expect(response.status).toBe(200);
    expect(response.headers.get('Vercel-CDN-Cache-Control')).toContain('max-age=900,');

    const body = newsResponseSchema.parse(await response.json());
    expect(body.events.map(event => event.type)).toEqual(['storm', 'earthquake', 'volcano']);
    expect(body).toMatchObject({
      updatedAt: '2026-12-18T18:00:00.000Z',
      enso: { phase: 'elNino', stage: 'active' },
      unavailable: []
    });
  });

  it('returns at most 20 events', async () => {
    const features = Array.from({ length: 30 }, (_, i) => quake(`q${i}`, { daysAgo: i / 10 }));
    mockSources({ usgs: () => Response.json({ features }) });
    const body = (await (await get()).json()) as NewsResponse;
    expect(body.events).toHaveLength(20);
  });

  it.each([
    ['usgs', 'earthquakes'],
    ['eonet', 'stormsAndVolcanoes'],
    ['noaa', 'enso']
  ] as const)('works without %s, says so, and asks again soon', async (source, name) => {
    mockSources({ [source]: down });
    const response = await get();
    expect(response.status).toBe(200);
    expect(response.headers.get('Vercel-CDN-Cache-Control')).toContain('max-age=120,');
    const body = newsResponseSchema.parse(await response.json());
    expect(body.unavailable).toEqual([name]);
    expect(body.events.length).toBeGreaterThan(0);
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('is an error, not an empty list, when every source fails', async () => {
    mockSources({
      usgs: () => Response.json({ changed: true }),
      eonet: () => {
        throw new TypeError('fetch failed');
      },
      noaa: down
    });
    const response = await get();
    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ error: 'unavailable' });
  });

  it('does not let a made-up parameter past the cache', async () => {
    const fetchMock = mockSources();
    expect((await get('?x=1')).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
