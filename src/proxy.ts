import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { authConfig } from './server/auth/config';
import { cachedSupabaseJwks } from './server/auth/jwks';

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const config = authConfig();
  if (!config) return response;

  const cookies = request.cookies.getAll();
  if (!cookies.some((cookie) => cookie.name.startsWith('sb-'))) {
    return response;
  }

  const auth = createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => cookies,
      setAll(values) {
        for (const { name, value } of values) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of values) {
          response.cookies.set(name, value, options);
        }
        response.headers.set('Cache-Control', 'private, no-store');
      },
    },
  });

  const jwks = await cachedSupabaseJwks();
  await auth.auth.getClaims(undefined, jwks ? { jwks } : undefined);
  return response;
}

export const config = {
  matcher: [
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
