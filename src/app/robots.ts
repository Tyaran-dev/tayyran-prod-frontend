import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export default function robots(): MetadataRoute.Robots {
    return {
        rules: [{ userAgent: '*' }],
        sitemap: [`${SITE_URL}/sitemap.xml`],
        host: SITE_URL,
    };
}
