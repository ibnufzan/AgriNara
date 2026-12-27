import { z } from 'zod';
import { profile } from '@/server/auth/access';
import {
  getPushSubscriptionStatus,
  isPushConfigured,
  removePushSubscription,
  upsertPushSubscription,
} from '@/server/services/web-push';

const headers = { 'Cache-Control': 'private, no-store' };

const jsonError = (status: number, message: string) =>
  Response.json({ success: false, error: { message } }, { status, headers });

const subscribeSchema = z.object({
  endpoint: z
    .string()
    .url()
    .max(2048)
    .refine((value) => value.startsWith('https://'), {
      message: 'Endpoint push harus menggunakan HTTPS.',
    }),
  keys: z.object({
    p256dh: z.string().min(10).max(512),
    auth: z.string().min(6).max(256),
  }),
});

const unsubscribeSchema = z.object({
  endpoint: z.string().url().max(2048),
});

async function requireActiveUser() {
  const account = await profile();
  if (!account) return jsonError(401, 'Silakan masuk terlebih dahulu.');
  if (account.status !== 'active') return jsonError(403, 'Akun nonaktif.');
  return account;
}

export async function GET(request: Request) {
  const account = await requireActiveUser();
  if (account instanceof Response) return account;

  const endpoint = new URL(request.url).searchParams.get('endpoint');
  const status = await getPushSubscriptionStatus(account.id, endpoint);
  return Response.json({ success: true, data: status }, { headers });
}

export async function POST(request: Request) {
  const account = await requireActiveUser();
  if (account instanceof Response) return account;

  if (!isPushConfigured()) {
    return jsonError(
      503,
      'Kunci VAPID Web Push belum dikonfigurasi di server.',
    );
  }

  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return jsonError(415, 'Gunakan format JSON.');
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError(400, 'Payload langganan tidak valid.');
  }

  const parsed = subscribeSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError(400, 'Data langganan push tidak lengkap atau tidak valid.');
  }

  await upsertPushSubscription(account.id, {
    endpoint: parsed.data.endpoint,
    p256dh: parsed.data.keys.p256dh,
    auth: parsed.data.keys.auth,
    userAgent: request.headers.get('user-agent'),
  });

  const status = await getPushSubscriptionStatus(
    account.id,
    parsed.data.endpoint,
  );
  return Response.json(
    { success: true, data: { saved: true, ...status } },
    { headers },
  );
}

export async function DELETE(request: Request) {
  const account = await requireActiveUser();
  if (account instanceof Response) return account;

  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return jsonError(415, 'Gunakan format JSON.');
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError(400, 'Payload tidak valid.');
  }

  const parsed = unsubscribeSchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError(400, 'Endpoint push tidak valid.');
  }

  await removePushSubscription(account.id, parsed.data.endpoint);
  const status = await getPushSubscriptionStatus(account.id);
  return Response.json(
    { success: true, data: { removed: true, ...status } },
    { headers },
  );
}
