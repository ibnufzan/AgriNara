import type { ResponseCookie } from 'next/dist/compiled/@edge-runtime/cookies';

export const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
export const SESSION_HINT_COOKIE = 'agrinara_session';

export function isSecureCookie() {
  return process.env.NODE_ENV === 'production';
}

export function isAuthSessionCookie(name: string) {
  return (
    name.startsWith('sb-') &&
    name.includes('-auth-token') &&
    !name.includes('code-verifier')
  );
}

export function buildAuthCookieOptions(
  options: Partial<ResponseCookie> | undefined,
  isRemoval: boolean,
): Partial<ResponseCookie> {
  const base: Partial<ResponseCookie> = {
    ...options,
    path: '/',
    sameSite: 'lax',
    httpOnly: true,
    secure: isSecureCookie(),
  };

  delete base.expires;

  return {
    ...base,
    maxAge: isRemoval ? 0 : SESSION_DURATION_SECONDS,
  };
}

export function buildHintCookieOptions(
  isRemoval: boolean,
): Partial<ResponseCookie> {
  return {
    path: '/',
    sameSite: 'lax',
    httpOnly: false,
    secure: isSecureCookie(),
    maxAge: isRemoval ? 0 : SESSION_DURATION_SECONDS,
  };
}
