import { absoluteHeadTags, resolveSiteUrl, robotsTxt, sitemapXml } from './seo';

describe('resolveSiteUrl', () => {
  it('prefers SITE_URL and normalises it to an origin', () => {
    expect(
      resolveSiteUrl({
        SITE_URL: 'https://weather.example/',
        VERCEL_PROJECT_PRODUCTION_URL: 'x.vercel.app'
      })
    ).toBe('https://weather.example');
  });

  it("falls back to Vercel's production domain", () => {
    expect(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'weather.vercel.app' })).toBe(
      'https://weather.vercel.app'
    );
  });

  it('is undefined without either, and rejects non-http URLs', () => {
    expect(resolveSiteUrl({})).toBeUndefined();
    expect(() => resolveSiteUrl({ SITE_URL: 'ftp://weather.example' })).toThrow(/http/);
  });
});

describe('robots.txt', () => {
  it('always has a valid group, and a sitemap when the site URL is known', () => {
    expect(robotsTxt(undefined)).toBe('User-agent: *\nAllow: /\n');
    expect(robotsTxt('https://weather.example')).toContain(
      'Sitemap: https://weather.example/sitemap.xml'
    );
  });
});

describe('sitemap.xml and absolute tags', () => {
  it('lists the indexable routes with absolute URLs', () => {
    const xml = sitemapXml('https://weather.example');
    expect(xml).toContain('<loc>https://weather.example/</loc>');
    expect(xml).toContain('<loc>https://weather.example/search</loc>');
    expect(xml).not.toContain('/search/');
  });

  it('points og:image and og:url at the site', () => {
    const tags = absoluteHeadTags('https://weather.example');
    expect(tags).toContain('property="og:image" content="https://weather.example/og-image.png"');
    expect(tags).toContain('property="og:url" content="https://weather.example/"');
  });
});
