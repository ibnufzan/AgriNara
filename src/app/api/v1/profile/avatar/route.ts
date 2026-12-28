import { profile } from '@/server/auth/access';
import {
  AvatarError,
  downloadUserAvatar,
  profileAvatarHref,
  removeUserAvatar,
  uploadUserAvatar,
} from '@/server/services/profile-avatar';

const noStore = { 'Cache-Control': 'private, no-store' };

const fail = (status: number, message: string) =>
  Response.json(
    { success: false, error: { message } },
    { status, headers: noStore },
  );

export async function GET(request: Request) {
  const account = await profile();
  if (!account) return fail(401, 'Silakan masuk.');
  if (account.status !== 'active') return fail(403, 'Akun nonaktif.');
  if (!account.avatarUrl) return fail(404, 'Foto profil belum tersedia.');

  if (account.avatarUrl.startsWith('https://')) {
    return new Response(null, {
      status: 302,
      headers: {
        Location: account.avatarUrl,
        'Cache-Control': 'private, no-store',
        'Referrer-Policy': 'no-referrer',
      },
    });
  }

  try {
    const file = await downloadUserAvatar(account.avatarUrl);
    if (!file) return fail(404, 'Foto profil tidak ditemukan.');
    const requestedVersion = new URL(request.url).searchParams.get('v');
    const cacheControl =
      requestedVersion === account.avatarUrl
        ? 'private, max-age=86400, immutable'
        : 'private, no-store';

    return new Response(file.bytes, {
      status: 200,
      headers: {
        'Content-Type': file.contentType,
        'Cache-Control': cacheControl,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    if (error instanceof AvatarError) {
      return fail(error.status, error.message);
    }
    return fail(503, 'Foto profil belum dapat dimuat.');
  }
}

export async function POST(request: Request) {
  const account = await profile();
  if (!account) return fail(401, 'Silakan masuk.');
  if (account.status !== 'active') return fail(403, 'Akun nonaktif.');

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail(400, 'Format unggahan foto tidak valid.');
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return fail(400, 'Pilih file foto terlebih dahulu.');
  }

  try {
    const savedPath = await uploadUserAvatar(account.id, file);
    return Response.json(
      {
        success: true,
        data: { avatarUrl: profileAvatarHref(savedPath) },
      },
      { status: 200, headers: noStore },
    );
  } catch (error) {
    if (error instanceof AvatarError) {
      return fail(error.status, error.message);
    }
    return fail(500, 'Foto profil gagal diperbarui.');
  }
}

export async function DELETE() {
  const account = await profile();
  if (!account) return fail(401, 'Silakan masuk.');
  if (account.status !== 'active') return fail(403, 'Akun nonaktif.');

  try {
    await removeUserAvatar(account.id);
    return Response.json(
      { success: true, data: { avatarUrl: null } },
      { status: 200, headers: noStore },
    );
  } catch (error) {
    if (error instanceof AvatarError) {
      return fail(error.status, error.message);
    }
    return fail(500, 'Foto profil gagal dihapus.');
  }
}
