import type { JWK } from '@supabase/supabase-js';
import { authConfig } from './config';

type JwksPayload = { keys: JWK[] };

const JWKS_TTL_MS = 10 * 60 * 1000;

const globalForJwks = globalThis as typeof globalThis & {
  __agrinaraJwks?: { data: JwksPayload; expiresAt: number };
  __agrinaraJwksInflight?: Promise<JwksPayload | undefined>;
};

export async function cachedSupabaseJwks(): Promise<JwksPayload | undefined> {
  const now = Date.now();
  const cached = globalForJwks.__agrinaraJwks;
  if (cached && cached.expiresAt > now) {
    return cached.data;
  }

  const config = authConfig();
  if (!config) return undefined;

  if (!globalForJwks.__agrinaraJwksInflight) {
    const endpoint = `${config.url.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`;
    globalForJwks.__agrinaraJwksInflight = fetch(endpoint, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    })
      .then(async (res) => {
        if (!res.ok) return undefined;
        const json = (await res.json()) as { keys?: JWK[] };
        if (!Array.isArray(json.keys) || json.keys.length === 0) {
          return undefined;
        }
        const payload: JwksPayload = { keys: json.keys };
        globalForJwks.__agrinaraJwks = {
          data: payload,
          expiresAt: Date.now() + JWKS_TTL_MS,
        };
        return payload;
      })
      .catch(() => cached?.data)
      .finally(() => {
        globalForJwks.__agrinaraJwksInflight = undefined;
      });
  }

  return globalForJwks.__agrinaraJwksInflight;
}
