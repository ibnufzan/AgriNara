import 'server-only';

type CacheEntry = {
  value: unknown;
  freshUntil: number;
  staleUntil: number;
};

const MAX_ENTRIES = 600;

const globalForCache = globalThis as typeof globalThis & {
  __agrinaraReadCache?: Map<string, CacheEntry>;
  __agrinaraReadInflight?: Map<string, Promise<unknown>>;
  __agrinaraReadEpoch?: number;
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

function currentEpoch() {
  return (globalForCache.__agrinaraReadEpoch ??= 0);
}

function writeEntry(
  map: Map<string, CacheEntry>,
  key: string,
  value: unknown,
  ttlMs: number,
  staleMs: number,
) {
  if (map.size >= MAX_ENTRIES && !map.has(key)) {
    const firstKey = map.keys().next().value;
    if (firstKey !== undefined) map.delete(firstKey);
  }
  const now = Date.now();
  map.set(key, {
    value,
    freshUntil: now + ttlMs,
    staleUntil: now + Math.max(ttlMs, staleMs),
  });
}

function startLoad<T>(
  map: Map<string, CacheEntry>,
  pending: Map<string, Promise<unknown>>,
  key: string,
  loader: () => Promise<T>,
  ttlMs: number,
  staleMs: number,
): Promise<T> {
  const epoch = currentEpoch();
  const promise = loader()
    .then((value) => {
      if (epoch === currentEpoch()) {
        writeEntry(map, key, value, ttlMs, staleMs);
      }
      return value;
    })
    .finally(() => {
      if (pending.get(key) === promise) {
        pending.delete(key);
      }
    });

  pending.set(key, promise);
  return promise;
}

export async function cachedRead<T>(
  key: string,
  loader: () => Promise<T>,
  ttlMs = 20_000,
  staleMs = ttlMs * 3,
): Promise<T> {
  const map = store();
  const now = Date.now();
  const hit = map.get(key);

  if (hit && hit.freshUntil > now) {
    return hit.value as T;
  }

  const pending = inflight();

  if (hit && hit.staleUntil > now) {
    if (!pending.has(key)) {
      void startLoad(map, pending, key, loader, ttlMs, staleMs).catch(() => {
        // Keep serving stale value until next attempt or invalidation.
      });
    }
    return hit.value as T;
  }

  const running = pending.get(key);
  if (running) {
    return running as Promise<T>;
  }

  return startLoad(map, pending, key, loader, ttlMs, staleMs);
}

export function invalidateReadCache(prefix?: string) {
  globalForCache.__agrinaraReadEpoch = currentEpoch() + 1;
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
