import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default function robots(): MetadataRoute.Robots {
    const siteUrl = SITE_URL.replace(/\/+$/, '');

    return {
        rules: [{ userAgent: '*' }],
        sitemap: [
            `${siteUrl}/sitemap.xml`,
            `${siteUrl}/blog-sitemap.xml`,
        ],
        host: siteUrl,
    };
}
