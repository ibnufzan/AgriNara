const CACHE_NAME = 'agrinara-static-v2';
const OFFLINE_URL = '/offline';
const PRECACHE_URLS = [
  OFFLINE_URL,
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

function isPublicStaticAsset(pathname) {
  return pathname.startsWith('/icons/') || pathname.startsWith('/images/');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API, auth callbacks, or Next.js build/data internals.
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/') ||
    url.pathname.startsWith('/_next/')
  ) {
    return;
  }

  // Network-first for document navigations; only fall back to /offline when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(OFFLINE_URL);
        return (
          cached ||
          new Response('Koneksi internet terputus.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          })
        );
      }),
    );
    return;
  }

  // Cache-first only for immutable/public branding images and icons.
  if (isPublicStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response && response.ok && response.type === 'basic') {
              const copy = response.clone();
              void caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});

self.addEventListener('push', (event) => {
  if (!event.data) return;

  let payload = {
    title: 'AgriNara',
    body: 'Ada pembaruan baru di ruang kerja AgriNara.',
    url: '/workspace',
    tag: 'agrinara-notification',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-192x192.png',
  };

  try {
    const parsed = event.data.json();
    if (parsed && typeof parsed === 'object') {
      payload = { ...payload, ...parsed };
    }
  } catch {
    const text = event.data.text();
    if (text) payload.body = text;
  }

  const targetUrl =
    typeof payload.url === 'string' &&
    payload.url.startsWith('/') &&
    !payload.url.startsWith('//')
      ? payload.url
      : '/workspace';

  event.waitUntil(
    self.registration.showNotification(payload.title || 'AgriNara', {
      body: payload.body,
      icon: payload.icon || '/icons/icon-192x192.png',
      badge: payload.badge || '/icons/icon-192x192.png',
      tag: payload.tag || 'agrinara-notification',
      vibrate: [120, 60, 120],
      data: { url: targetUrl },
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const rawUrl = event.notification.data?.url;
  const relativePath =
    typeof rawUrl === 'string' &&
    rawUrl.startsWith('/') &&
    !rawUrl.startsWith('//')
      ? rawUrl
      : '/workspace';
  const destinationUrl = new URL(relativePath, self.location.origin).href;

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (client.url.startsWith(self.location.origin) && 'focus' in client) {
            if ('navigate' in client) {
              return client.navigate(destinationUrl).then((c) => c?.focus());
            }
            return client.focus();
          }
        }
        return self.clients.openWindow(destinationUrl);
      }),
  );
});
