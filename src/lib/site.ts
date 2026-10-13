export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tayyran.com';

export const APP_LOCALES = ['en', 'ar'] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

export function buildLocalePath(path: string, locale: AppLocale): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return normalizedPath === '/' ? `/${locale}` : `/${locale}${normalizedPath}`;
}
