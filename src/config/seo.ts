// Build-time SEO files. Used by the Vite plugin in vite.config.ts (Node), kept here to be unit-tested.

import { applyPageHead, fullTitle, STATIC_PAGES, type StaticPath } from './pageHead.ts';

/** Indexable routes for the sitemap (city pages are reached through search). */
export const SITEMAP_PATHS = Object.keys(STATIC_PAGES) as StaticPath[];

/**
 * Routes prerendered as their own HTML file. "/" keeps index.html as is: it's also the SPA
 * fallback for every other URL, so its tags stay generic.
 */
export const PRERENDERED_PATHS = SITEMAP_PATHS.filter(path => path !== '/');

/** "/about" → "about.html" (vercel.json rewrites the route to it). */
export function staticPageFile(path: StaticPath): string {
  return `${path.slice(1)}.html`;
}

/** Prerendered copies of index.html, one per static route, with that route's head tags. */
export function staticPages(indexHtml: string, siteUrl: string | undefined) {
  return PRERENDERED_PATHS.map(path => ({
    fileName: staticPageFile(path),
    source: applyPageHead(indexHtml, {
      title: fullTitle(STATIC_PAGES[path].title),
      description: STATIC_PAGES[path].description,
      url: siteUrl ? `${siteUrl}${path}` : undefined
    })
  }));
}

export const OG_IMAGE_PATH = '/og-image.png';

/**
 * The public origin, from SITE_URL or Vercel's production domain. Without it the build still
 * works, but tags that require absolute URLs (og:url, og:image, Sitemap) are left out.
 */
export function resolveSiteUrl(env: Record<string, string | undefined>): string | undefined {
  const raw =
    env.SITE_URL ??
    (env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined);
  if (!raw) return undefined;
  const url = new URL(raw);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error(`SITE_URL must be an http(s) URL, got ${raw}`);
  }
  return url.origin;
}

export function robotsTxt(siteUrl: string | undefined): string {
  const lines = ['User-agent: *', 'Allow: /'];
  if (siteUrl) lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}

export function sitemapXml(siteUrl: string): string {
  const urls = SITEMAP_PATHS.map(path => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/** Open Graph / Twitter tags that must be absolute URLs. */
export function absoluteHeadTags(siteUrl: string): string {
  const image = `${siteUrl}${OG_IMAGE_PATH}`;
  return [
    `<meta property="og:url" content="${siteUrl}/" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:image" content="${image}" />`
  ].join('\n    ');
}
