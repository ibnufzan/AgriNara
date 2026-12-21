import 'server-only';

type CacheEntry = {
  value: unknown;
  expiresAt: number;
};

const MAX_ENTRIES = 600;

const globalForCache = globalThis as typeof globalThis & {
  __agrinaraReadCache?: Map<string, CacheEntry>;
  __agrinaraReadInflight?: Map<string, Promise<unknown>>;
};

function store() {
  return (globalForCache.__agrinaraReadCache ??= new Map<string, CacheEntry>());
}

function inflight() {
  return (globalForCache.__agrinaraReadInflight ??= new Map<
    string,
    Promise<unknown>
  >());
}

export async function cachedRead<T>(
  key: string,
  loader: () => Promise<T>,
  ttlMs = 20_000,
): Promise<T> {
  const map = store();
  const now = Date.now();
  const hit = map.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const pending = inflight();
  const running = pending.get(key);
  if (running) {
    return running as Promise<T>;
  }

  const promise = loader()
    .then((value) => {
      if (map.size >= MAX_ENTRIES) {
        const firstKey = map.keys().next().value;
        if (firstKey !== undefined) map.delete(firstKey);
      }
      map.set(key, { value, expiresAt: Date.now() + ttlMs });
      return value;
    })
    .finally(() => {
      pending.delete(key);
    });

  pending.set(key, promise);
  return promise;
}

export function invalidateReadCache(prefix?: string) {
  const map = store();
  if (!prefix) {
    map.clear();
    return;
  }
  for (const key of map.keys()) {
    if (key.startsWith(prefix)) {
      map.delete(key);
    }
  }
}
