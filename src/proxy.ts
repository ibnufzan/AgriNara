import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { authConfig } from './server/auth/config';
import {
  buildAuthCookieOptions,
  buildHintCookieOptions,
  isAuthSessionCookie,
  SESSION_HINT_COOKIE,
} from './server/auth/cookie-options';
import { cachedSupabaseJwks } from './server/auth/jwks';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = authConfig();
  if (!config) return response;

  const requestCookies = request.cookies.getAll();
  if (!requestCookies.some((cookie) => cookie.name.startsWith('sb-'))) {
    return response;
  }

  const auth = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => requestCookies,
      setAll(values) {
        // Never wipe active session cookies from proxy on concurrent refresh races;
        // explicit logout happens in Server Actions / route handlers.
        const safeValues = values.filter(
          ({ name, value, options }) =>
            !isAuthSessionCookie(name) ||
            (Boolean(value) && options?.maxAge !== 0),
        );
        if (!safeValues.length) return;

        let wroteSession = false;
        for (const { name, value } of safeValues) {
          request.cookies.set(name, value);
          if (isAuthSessionCookie(name) && value) wroteSession = true;
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of safeValues) {
          const isRemoval = !value || options?.maxAge === 0;
          response.cookies.set(
            name,
            value,
            buildAuthCookieOptions(options, isRemoval),
          );
        }
        if (wroteSession) {
          response.cookies.set(
            SESSION_HINT_COOKIE,
            '1',
            buildHintCookieOptions(false),
          );
        }
        response.headers.set('Cache-Control', 'private, no-store');
      },
    },
  });

  const jwks = await cachedSupabaseJwks();
  const { data: claimsData } = await auth.auth.getClaims(
    undefined,
    jwks ? { jwks } : undefined,
  );
  if (
    claimsData?.claims?.sub &&
    request.cookies.get(SESSION_HINT_COOKIE)?.value !== '1'
  ) {
    response.cookies.set(
      SESSION_HINT_COOKIE,
      '1',
      buildHintCookieOptions(false),
    );
  }
  return response;
}

export const config = {
  matcher: [
    '/',
    '/workspace/:path*',
    '/company/:path*',
    '/officer/:path*',
    '/farmer/:path*',
    '/supplier/:path*',
    '/api/v1/:path*',
    '/onboarding/:path*',
    '/login',
    '/register',
    '/reset-password',
  ],
};
