import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { authConfig } from './config';
import {
  buildAuthCookieOptions,
  buildHintCookieOptions,
  isAuthSessionCookie,
  SESSION_HINT_COOKIE,
} from './cookie-options';

export async function authClient() {
  const config = authConfig();
  if (!config) return null;
  const jar = await cookies();

  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          let wroteSession = false;
          let clearedSession = false;

          for (const { name, value, options: cookieOpts } of values) {
            const isRemoval = !value || cookieOpts?.maxAge === 0;
            jar.set(
              name,
              value,
              buildAuthCookieOptions(cookieOpts, isRemoval),
            );
            if (isAuthSessionCookie(name)) {
              if (isRemoval) clearedSession = true;
              else wroteSession = true;
            }
          }

          if (wroteSession) {
            jar.set(SESSION_HINT_COOKIE, '1', buildHintCookieOptions(false));
          } else if (clearedSession) {
            jar.set(SESSION_HINT_COOKIE, '', buildHintCookieOptions(true));
          }
        } catch {
          // The proxy refreshes cookies before Server Components render.
        }
      },
    },
  });
}
