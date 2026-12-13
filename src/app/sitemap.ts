import type { MetadataRoute } from 'next';
import { APP_LOCALES, SITE_URL, buildLocalePath } from '@/lib/site';

const PUBLIC_FRONTEND_PATHS = [
    '/',
    '/about-us',
    '/contact',
    '/packages',
    '/blog',
    '/termsandconditions',
    '/privacypolicy',
    '/cookiespolicy',
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
    const urls: MetadataRoute.Sitemap = [];

    for (const locale of APP_LOCALES) {
        for (const path of PUBLIC_FRONTEND_PATHS) {
            if (locale === 'en' && path === '/blog') continue;

            const fullPath = buildLocalePath(path, locale);
            urls.push({
                url: `${SITE_URL}${fullPath}`,
            });
        }
    }

    return urls;
}
