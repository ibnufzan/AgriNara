import { z } from 'zod';
import { profile } from '@/server/auth/access';
import { invalidateNotificationCache } from '@/server/read-cache';
import {
  listNotifications,
  markNotificationsRead,
  unreadNotifications,
} from '@/server/services/notifications';

type Context = { params: Promise<{ path?: string[] }> };
const headers = { 'Cache-Control': 'private, no-store' };
const error = (status: number, message: string) =>
  Response.json({ success: false, error: { message } }, { status, headers });

async function access(request: Request) {
  const account = await profile();
  if (!account) return error(401, 'Silakan masuk.');
  if (account.status !== 'active') return error(403, 'Akun nonaktif.');
  const value = new URL(request.url).searchParams.get('companyId');
  const company = z
    .uuid()
    .optional()
    .safeParse(value ?? undefined);
  if (!company.success) return error(400, 'Ruang kerja tidak valid.');
  return { userId: account.id, companyId: company.data };
}

export async function GET(request: Request, { params }: Context) {
  const scope = await access(request);
  if (scope instanceof Response) return scope;
  if ((await params).path?.length) return error(404, 'Rute tidak ditemukan.');
  const [items, unread] = await Promise.all([
    listNotifications(scope.userId, scope.companyId),
    unreadNotifications(scope.userId, scope.companyId),
  ]);
  return Response.json({ success: true, data: { items, unread } }, { headers });
}

export async function POST(request: Request, { params }: Context) {
  const scope = await access(request);
  if (scope instanceof Response) return scope;
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return error(415, 'Gunakan JSON.');
  }
  const { path = [] } = await params;
  const id = z.uuid().safeParse(path[0]);
  const all = path.length === 1 && path[0] === 'read-all';
  if (!all && !(id.success && path.length === 2 && path[1] === 'read')) {
    return error(404, 'Rute tidak ditemukan.');
  }
  const changed = await markNotificationsRead(scope.userId, {
    id: all ? undefined : id.data,
    companyId: scope.companyId,
  });
  invalidateNotificationCache();
  return Response.json({ success: true, data: { changed } }, { headers });
}
