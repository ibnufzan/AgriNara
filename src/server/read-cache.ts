import 'server-only';

type CacheEntry = {
  value: unknown;
  freshUntil: number;
  staleUntil: number;
};

type CacheMatcher = string | ((key: string) => boolean);

type InvalidationEvent = {
  seq: number;
  match: (key: string) => boolean;
};

const MAX_ENTRIES = 600;
const MAX_INVALIDATION_LOG = 100;

const globalForCache = globalThis as typeof globalThis & {
  __agrinaraReadCache?: Map<string, CacheEntry>;
  __agrinaraReadInflight?: Map<string, Promise<unknown>>;
  __agrinaraReadSeq?: number;
  __agrinaraReadInvalidations?: InvalidationEvent[];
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

function invalidations() {
  return (globalForCache.__agrinaraReadInvalidations ??= []);
}

function nextSeq() {
  const next = (globalForCache.__agrinaraReadSeq ?? 0) + 1;
  globalForCache.__agrinaraReadSeq = next;
  return next;
}

function currentSeq() {
  return (globalForCache.__agrinaraReadSeq ??= 0);
}

function toPredicate(filter?: CacheMatcher): (key: string) => boolean {
  if (!filter) return () => true;
  if (typeof filter === 'function') return filter;
  return (key: string) => key.startsWith(filter);
}

function wasInvalidatedSince(key: string, startedSeq: number): boolean {
  const events = invalidations();
  for (let i = events.length - 1; i >= 0; i -= 1) {
    const event = events[i];
    if (event.seq <= startedSeq) break;
    if (event.match(key)) return true;
  }
  return false;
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
  const startedSeq = currentSeq();
  const promise = loader()
    .then((value) => {
      if (!wasInvalidatedSince(key, startedSeq)) {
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

export function invalidateReadCache(filter?: CacheMatcher) {
  const match = toPredicate(filter);
  const events = invalidations();
  events.push({ seq: nextSeq(), match });
  if (events.length > MAX_INVALIDATION_LOG) {
    events.splice(0, events.length - MAX_INVALIDATION_LOG);
  }

  const map = store();
  if (!filter) {
    map.clear();
    return;
  }
  for (const key of map.keys()) {
    if (match(key)) {
      map.delete(key);
    }
  }
}

export function invalidateNotificationCache() {
  invalidateReadCache(
    (key) =>
      key.includes(':unread:') ||
      key.includes(':notifications:') ||
      key.startsWith('company:dashboard:'),
  );
}

export function invalidateOperationalCache() {
  invalidateReadCache(
    (key) => !key.startsWith('auth:') && !key.includes(':weather:'),
  );
}
