import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import next from 'next';
import { createServer } from 'node:http';

const hostname = '127.0.0.1';
const companyId = randomUUID();

test('production build serves public routes and protects private routes', async (test) => {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, hostname, resolve);
  });

  const { port } = server.address();
  const app = next({ dev: false, hostname, port });
  test.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await app.close();
  });
  await app.prepare();
  server.on('request', app.getRequestHandler());
  const base = 'http://' + hostname + ':' + port;
  const get = (path) =>
    fetch(base + path, {
      redirect: 'manual',
      signal: AbortSignal.timeout(15000),
    });

  const pages = [
    '/',
    '/cara-kerja',
    '/solusi',
    '/tentang',
    '/faq',
    '/privasi',
    '/ketentuan',
    '/login',
    '/register',
    '/invitation',
  ];
  for (const path of pages) {
    const response = await get(path);
    assert.equal(response.status, 200, path);
    assert.match(await response.text(), /<h1[ >]/, path);
  }
  for (const path of [
    '/workspace',
    '/company/' + companyId,
    '/supplier/dashboard',
  ]) {
    const response = await get(path);
    assert.ok([307, 308].includes(response.status), path);
    assert.match(response.headers.get('location') ?? '', /\/login$/, path);
  }
  for (const path of [
    '/auth/me',
    '/contracts',
    '/farm-reports',
    '/orders',
    '/products',
    '/companies/current/dashboard',
    '/escrow/accounts',
    '/partners',
    '/audit-logs',
    '/notifications',
    '/farm-reports/' + companyId + '/attachments/' + randomUUID(),
  ]) {
    const response = await get('/api/v1' + path + '?companyId=' + companyId);
    assert.equal(response.status, 401, path);
    assert.equal((await response.json()).success, false, path);
  }
});
