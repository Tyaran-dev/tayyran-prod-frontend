import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const pathSegments = request.nextUrl.pathname.split('/').filter(Boolean);
  const isEnglishBlogPath =
    pathSegments[0] === 'en' &&
    pathSegments[1] === 'blog' &&
    (pathSegments.length === 2 ||
      pathSegments.length === 4 ||
      (pathSegments.length === 3 && pathSegments[2] !== 'search'));

  if (isEnglishBlogPath) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = redirectUrl.pathname.replace(/^\/en(?=\/|$)/, '/ar');
    return NextResponse.redirect(redirectUrl, 301);
  }

  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: [
    '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
    '/en/blog/:path*',
  ],
};