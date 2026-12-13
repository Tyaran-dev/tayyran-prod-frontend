import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

const CMS_SITEMAP_INDEX_URL = 'https://articles.tayyran.com/sitemap_index.xml';
const SITEMAP_REVALIDATE_SECONDS = 3600;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function decodeXml(value: string): string {
  return value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function getTagValue(xml: string, tag: string): string | null {
  const match = xml.match(new RegExp(`<${tag}[^>]*>\\s*([\\s\\S]*?)\\s*</${tag}>`, 'i'));
  return match ? decodeXml(match[1]) : null;
}

async function fetchSitemap(url: string): Promise<string> {
  const response = await fetch(url, {
    next: { revalidate: SITEMAP_REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    throw new Error(`CMS sitemap request failed (${response.status}): ${url}`);
  }

  return response.text();
}

async function getArticleSitemapEntries(): Promise<Array<{ url: string; lastModified: string | null }>> {
  const indexXml = await fetchSitemap(CMS_SITEMAP_INDEX_URL);
  const sitemapUrls = [...indexXml.matchAll(/<sitemap\b[^>]*>([\s\S]*?)<\/sitemap>/gi)]
    .map(([, sitemap]) => getTagValue(sitemap, 'loc'))
    .filter((url): url is string => url !== null)
    .filter((url) => {
      const parsedUrl = new URL(url);
      return parsedUrl.hostname === 'articles.tayyran.com'
        && /\/post-sitemap\d+\.xml$/i.test(parsedUrl.pathname);
    });

  const sitemapXmls = await Promise.all(sitemapUrls.map(fetchSitemap));
  const entries = new Map<string, string | null>();

  for (const sitemapXml of sitemapXmls) {
    const urlBlocks = sitemapXml.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi);

    for (const [, urlBlock] of urlBlocks) {
      const location = getTagValue(urlBlock, 'loc');
      if (!location) continue;

      const sourceUrl = new URL(location);
      if (sourceUrl.hostname !== 'tayyran.com') continue;

      const articlePath = sourceUrl.pathname.match(/^\/(?:ar\/)?blog\/([^/]+)\/([^/]+)\/?$/i);
      if (!articlePath) continue;

      const normalizedPath = `/ar/blog/${articlePath[1]}/${articlePath[2]}`;
      const lastModified = getTagValue(urlBlock, 'lastmod');
      entries.set(normalizedPath, lastModified);
    }
  }

  return [...entries].map(([path, lastModified]) => ({
    url: path,
    lastModified,
  }));
}

export async function GET(): Promise<Response> {
  const siteUrl = SITE_URL.replace(/\/+$/, '');
  const sitemapEntries = await getArticleSitemapEntries();
  const entries = sitemapEntries.map(({ url, lastModified }) => [
    '  <url>',
    `    <loc>${escapeXml(`${siteUrl}${url}`)}</loc>`,
    ...(lastModified ? [`    <lastmod>${escapeXml(lastModified)}</lastmod>`] : []),
    '  </url>',
  ].join('\n'));

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
