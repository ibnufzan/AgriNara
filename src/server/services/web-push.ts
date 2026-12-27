import 'server-only';

import { and, count, eq, inArray } from 'drizzle-orm';
import { after } from 'next/server';
import { sendNotification, setVapidDetails } from 'web-push';
import { db } from '@/db';
import { pushSubscriptions } from '@/db/schema/notifications';

export type PushDispatchItem = {
  recipientId: string;
  title: string;
  body: string;
  href: string;
  tag?: string;
};

export type PushDeliverySummary = {
  attempted: number;
  delivered: number;
  removed: number;
  failed: number;
};

let configuredSignature: string | null = null;

export function vapidPublicKey(): string | null {
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  return key ? key : null;
}

export function isPushConfigured(): boolean {
  return Boolean(
    vapidPublicKey() && process.env.VAPID_PRIVATE_KEY?.trim(),
  );
}

function ensureVapidConfigured(): boolean {
  const publicKey = vapidPublicKey();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  if (!publicKey || !privateKey) return false;

  const subject =
    process.env.VAPID_SUBJECT?.trim() || 'mailto:admin@agrinara.id';
  const signature = `${subject}|${publicKey}|${privateKey.slice(0, 8)}`;
  if (configuredSignature !== signature) {
    setVapidDetails(subject, publicKey, privateKey);
    configuredSignature = signature;
  }
  return true;
}

export async function upsertPushSubscription(
  userId: string,
  input: {
    endpoint: string;
    p256dh: string;
    auth: string;
    userAgent?: string | null;
  },
) {
  const now = new Date();
  await db()
    .insert(pushSubscriptions)
    .values({
      userId,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      userAgent: input.userAgent?.slice(0, 300) ?? null,
      lastUsedAt: now,
    })
    .onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: {
        userId,
        p256dh: input.p256dh,
        auth: input.auth,
        userAgent: input.userAgent?.slice(0, 300) ?? null,
        lastUsedAt: now,
      },
    });
}

export async function removePushSubscription(
  userId: string,
  endpoint: string,
) {
  await db()
    .delete(pushSubscriptions)
    .where(
      and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint),
      ),
    );
}

export async function getPushSubscriptionStatus(
  userId: string,
  endpoint?: string | null,
) {
  const [{ total }] = await db()
    .select({ total: count() })
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));

  let currentEndpointActive = false;
  if (endpoint) {
    const [match] = await db()
      .select({ id: pushSubscriptions.id })
      .from(pushSubscriptions)
      .where(
        and(
          eq(pushSubscriptions.userId, userId),
          eq(pushSubscriptions.endpoint, endpoint),
        ),
      )
      .limit(1);
    currentEndpointActive = Boolean(match);
  }

  return {
    configured: isPushConfigured(),
    publicKey: vapidPublicKey(),
    deviceCount: total,
    currentEndpointActive,
  };
}

function getPushStatusCode(error: unknown): number | null {
  if (
    typeof error === 'object' &&
    error !== null &&
    'statusCode' in error &&
    typeof (error as { statusCode: unknown }).statusCode === 'number'
  ) {
    return (error as { statusCode: number }).statusCode;
  }
  return null;
}

export async function sendPushToUsers(
  items: PushDispatchItem[],
): Promise<PushDeliverySummary> {
  if (!items.length || !ensureVapidConfigured()) {
    return { attempted: 0, delivered: 0, removed: 0, failed: 0 };
  }

  const recipientIds = [...new Set(items.map((item) => item.recipientId))];
  const subscriptions = await db()
    .select()
    .from(pushSubscriptions)
    .where(inArray(pushSubscriptions.userId, recipientIds));

  if (!subscriptions.length) {
    return { attempted: 0, delivered: 0, removed: 0, failed: 0 };
  }

  const byUser = new Map<string, typeof subscriptions>();
  for (const sub of subscriptions) {
    const list = byUser.get(sub.userId) ?? [];
    list.push(sub);
    byUser.set(sub.userId, list);
  }

  const tasks: Array<{
    subscriptionId: string;
    promise: Promise<unknown>;
  }> = [];

  for (const item of items) {
    const targets = byUser.get(item.recipientId) ?? [];
    if (!targets.length) continue;

    const payload = JSON.stringify({
      title: item.title,
      body: item.body,
      url: item.href,
      tag: item.tag ?? 'agrinara-notification',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-192x192.png',
    });

    for (const sub of targets) {
      tasks.push({
        subscriptionId: sub.id,
        promise: sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payload,
          { TTL: 60 * 60 * 12 },
        ),
      });
    }
  }

  if (!tasks.length) {
    return { attempted: 0, delivered: 0, removed: 0, failed: 0 };
  }

  const settled = await Promise.allSettled(tasks.map((task) => task.promise));
  const expiredIds: string[] = [];
  let delivered = 0;
  let failed = 0;

  settled.forEach((result, idx) => {
    if (result.status === 'fulfilled') {
      delivered += 1;
      return;
    }
    const statusCode = getPushStatusCode(result.reason);
    if (statusCode === 404 || statusCode === 410) {
      expiredIds.push(tasks[idx].subscriptionId);
    } else {
      failed += 1;
      console.error('Web Push delivery failed:', {
        statusCode,
        message:
          result.reason instanceof Error
            ? result.reason.message
            : 'Unknown error',
      });
    }
  });

  if (expiredIds.length) {
    await db()
      .delete(pushSubscriptions)
      .where(inArray(pushSubscriptions.id, expiredIds));
  }

  return {
    attempted: tasks.length,
    delivered,
    removed: expiredIds.length,
    failed,
  };
}

export function schedulePushDispatch(items: PushDispatchItem[]) {
  if (!items.length || !isPushConfigured()) return;

  const run = async () => {
    try {
      await sendPushToUsers(items);
    } catch (error) {
      console.error('Scheduled Web Push dispatch error:', error);
    }
  };

  try {
    after(run);
  } catch {
    void run();
  }
}

export async function sendTestPush(
  userId: string,
  href = '/workspace',
): Promise<PushDeliverySummary> {
  return sendPushToUsers([
    {
      recipientId: userId,
      title: 'AgriNara',
      body: 'Notifikasi push aktif di perangkat ini. Pembaruan kontrak, laporan, dan voucher akan masuk otomatis.',
      href,
      tag: 'agrinara-test-' + Date.now(),
    },
  ]);
}
