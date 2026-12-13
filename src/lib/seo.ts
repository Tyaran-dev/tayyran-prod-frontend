import type { Metadata } from 'next';
import type { WPPost, RankMathSEOHead, ParsedSEOMeta } from '@/types/wordpress';
import { stripHtml } from './utils';
import { SITE_URL, type AppLocale } from './site';

const RANKMATH_API_BASE = 'https://articles.tayyran.com/wp-json/rankmath/v1/getHead';

/**
 * Fetch SEO metadata from RankMath API.
 */
export async function getRankMathSEO(url: string): Promise<RankMathSEOHead | null> {
  try {
    const res = await fetch(`${RANKMATH_API_BASE}?url=${encodeURIComponent(url)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    console.error('Failed to fetch RankMath SEO:', error);
    return null;
  }
}

/**
 * Parse HTML head string from RankMath into a structured object.
 */
function parseRankMathHead(headString: string): Partial<ParsedSEOMeta> {
  const meta: Partial<ParsedSEOMeta> = {};

  // Very basic regex parsing for key SEO elements
  const titleMatch = headString.match(/<title>(.*?)<\/title>/i);
  if (titleMatch) meta.title = titleMatch[1];

  const descMatch = headString.match(/<meta\s+name=["']description["']\s+content=["'](.*?)["']/i);
  if (descMatch) meta.description = descMatch[1];

  const canonicalMatch = headString.match(/<link\s+rel=["']canonical["']\s+href=["'](.*?)["']/i);
  if (canonicalMatch) meta.canonical = canonicalMatch[1];

  const ogTitleMatch = headString.match(/<meta\s+property=["']og:title["']\s+content=["'](.*?)["']/i);
  if (ogTitleMatch) meta.ogTitle = ogTitleMatch[1];

  const ogDescMatch = headString.match(/<meta\s+property=["']og:description["']\s+content=["'](.*?)["']/i);
  if (ogDescMatch) meta.ogDescription = ogDescMatch[1];

  const ogImageMatch = headString.match(/<meta\s+property=["']og:image["']\s+content=["'](.*?)["']/i);
  if (ogImageMatch) meta.ogImage = ogImageMatch[1];

  return meta;
}

async function getArticleSeoData(post: WPPost): Promise<Partial<ParsedSEOMeta>> {
  const rmData = await getRankMathSEO(`https://articles.tayyran.com/${post.slug}`);
  return rmData?.success && rmData.head
    ? parseRankMathHead(rmData.head)
    : {};
}

/**
 * Generate Next.js Metadata object for an article.
 */
export async function generateArticleMetadata(post: WPPost): Promise<Metadata> {
  const rmParsed = await getArticleSeoData(post);

  console.log(rmParsed,"rmParsed here 555555")

  // Fallbacks
  const title = rmParsed.title || stripHtml(post.title.rendered);
  const description = rmParsed.description || stripHtml(post.excerpt.rendered).substring(0, 160);
  const imageUrl = rmParsed.ogImage || post._embedded?.['wp:featuredmedia']?.[0]?.source_url || '/assets/images/blog-placeholder.jpg';
  const url = rmParsed.canonical || `${SITE_URL}/ar/blog/${post._embedded?.['wp:term']?.[0]?.find(t => t.taxonomy === 'category')?.slug || 'uncategorized'}/${post.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: rmParsed.ogTitle || title,
      description: rmParsed.ogDescription || description,
      url,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.modified,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: rmParsed.twitterTitle || title,
      description: rmParsed.twitterDescription || description,
      images: [imageUrl],
    },
  };
}

/**
 * Generate BlogPosting JSON-LD Schema.
 */
export async function generateArticleJsonLd(
  post: WPPost,
  categorySlug: string,
  locale: AppLocale,
) {
  const rmParsed = await getArticleSeoData(post);
  const title = stripHtml(post.title.rendered);
  const description = rmParsed.description || stripHtml(post.excerpt.rendered).substring(0, 160);
  const imageUrl = post._embedded?.['wp:featuredmedia']?.[0]?.source_url || `${SITE_URL}/assets/images/blog-placeholder.jpg`;
  const articlePath = `/${locale}/blog/${encodeURIComponent(categorySlug)}/${encodeURIComponent(post.slug)}`;
  const articleUrl = `${SITE_URL}${articlePath}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    image: imageUrl,
    datePublished: post.date,
    dateModified: post.modified,
    inLanguage: locale,
    author: {
      '@type': 'Organization',
      name: 'طيران',
      url: `${SITE_URL}/`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'طيران',
      url: `${SITE_URL}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };
}

/**
 * Generate Breadcrumb JSON-LD Schema.
 */
export function generateBreadcrumbJsonLd(items: Array<{ name: string; url?: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

/**
 * Generate Organization JSON-LD Schema.
 */
export function generateOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Tayraan',
    url: SITE_URL,
    logo: `${SITE_URL}/Icon.png`,
    sameAs: [
      // Add social links here if available
    ]
  };
}
