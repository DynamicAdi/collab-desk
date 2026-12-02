import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, decodeSession, PUBLIC_API, OWNER_ONLY, startsWithAny } from '@/lib/session';
import { isPublicUsername } from '@/lib/username';

/**
 * Route protection (Next.js 16 renamed `middleware.ts` → `proxy.ts`; same job, runs before every matched request).
 *  - App pages      → need a session, except public profile, tracking, and auth pages
 *  - /api/*        → needs a session (except PUBLIC_API), else 401 JSON
 *  - OWNER_ONLY    → owner role only (403 / redirect)
 *  - API writes    → must come from our own origin (CSRF guard)
 *  - /login, /register → public auth pages; active users redirect server-side
 * Route handlers re-check the user in the DB as a second layer (lib/api.ts).
 */
export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isApi = path.startsWith('/api/');
  const session = decodeSession(req.cookies.get(SESSION_COOKIE)?.value);

  if (isApi && startsWithAny(path, PUBLIC_API)) return NextResponse.next();

  const isPublicAuthPage = path === '/login' || path === '/register';
  const publicSlug = path.slice(1).replace(/\/+$/, '');
  const isPublicCreatorProfile = !path.slice(1).includes('/') && isPublicUsername(publicSlug);
  const isPublicPage = path === '/' || isPublicAuthPage || isPublicCreatorProfile || startsWithAny(path, ['/t/', '/media/']);
  if (!session && !isPublicPage) {
    if (isApi) return NextResponse.json({ error: 'Please log in' }, { status: 401 });
    const url = new URL('/login', req.url); url.searchParams.set('next', path);
    return NextResponse.redirect(url);
  }

  if (session && startsWithAny(path, OWNER_ONLY) && session.role !== 'OWNER') {
    return isApi ? NextResponse.json({ error: 'Only the owner can do this' }, { status: 403 }) : NextResponse.redirect(new URL('/dashboard', req.url));
  }

  if (isApi && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== (req.headers.get('x-forwarded-host') || req.headers.get('host'))) {
      return NextResponse.json({ error: 'Cross-site request blocked' }, { status: 403 });
    }
  }

  const res = NextResponse.next();
  res.headers.set('X-Frame-Options', 'SAMEORIGIN');
  res.headers.set('Referrer-Policy', 'same-origin');
  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
