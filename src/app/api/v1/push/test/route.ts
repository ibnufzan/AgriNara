import { z } from 'zod';
import { profile } from '@/server/auth/access';
import { isPushConfigured, sendTestPush } from '@/server/services/web-push';

const headers = { 'Cache-Control': 'private, no-store' };

const jsonError = (status: number, message: string) =>
  Response.json({ success: false, error: { message } }, { status, headers });

const bodySchema = z
  .object({
    href: z
      .string()
      .max(256)
      .refine((v) => v.startsWith('/') && !v.startsWith('//'), {
        message: 'Tautan tujuan tidak valid.',
      })
      .optional(),
  })
  .optional();

export async function POST(request: Request) {
  const account = await profile();
  if (!account) return jsonError(401, 'Silakan masuk terlebih dahulu.');
  if (account.status !== 'active') return jsonError(403, 'Akun nonaktif.');

  if (!isPushConfigured()) {
    return jsonError(
      503,
      'Kunci VAPID Web Push belum dikonfigurasi di server.',
    );
  }

  let href = '/workspace';
  if (request.headers.get('content-type')?.startsWith('application/json')) {
    try {
      const parsed = bodySchema.safeParse(await request.json());
      if (parsed.success && parsed.data?.href) {
        href = parsed.data.href;
      }
    } catch {
      // Ignore empty/invalid optional body and keep default href.
    }
  }

  const summary = await sendTestPush(account.id, href);
  if (summary.attempted === 0) {
    return jsonError(
      400,
      'Belum ada perangkat terdaftar untuk akun ini. Aktifkan notifikasi terlebih dahulu.',
    );
  }

  return Response.json({ success: true, data: summary }, { headers });
}
