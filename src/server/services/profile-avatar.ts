import 'server-only';

import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema/identity';
import { invalidateReadCache } from '@/server/read-cache';

export const AVATAR_BUCKET = 'user-profile-photos';
export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} as const;

type AvatarMediaType = keyof typeof EXTENSIONS;

export class AvatarError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export function profileAvatarHref(
  avatarUrl: string | null | undefined,
): string | null {
  if (!avatarUrl) return null;
  if (avatarUrl.startsWith('https://')) return avatarUrl;
  return `/api/v1/profile/avatar?v=${encodeURIComponent(avatarUrl)}`;
}

function avatarBucket() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new AvatarError('Penyimpanan foto profil belum dikonfigurasi.', 503);
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: AbortSignal.timeout(12_000),
        }),
    },
  }).storage.from(AVATAR_BUCKET);
}

function detectImageType(bytes: Uint8Array): AvatarMediaType | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, i) => bytes[i] === byte)) {
    return 'image/png';
  }
  const ascii = new TextDecoder();
  if (
    ascii.decode(bytes.slice(0, 4)) === 'RIFF' &&
    ascii.decode(bytes.slice(8, 12)) === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

function contentTypeFromPath(path: string, fallback?: string): AvatarMediaType {
  if (fallback === 'image/jpeg' || fallback === 'image/png' || fallback === 'image/webp') {
    return fallback;
  }
  const lower = path.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

function isManagedStoragePath(path: string | null | undefined): path is string {
  return Boolean(path && !path.startsWith('http://') && !path.startsWith('https://'));
}

export async function uploadUserAvatar(
  userId: string,
  file: File,
): Promise<string> {
  if (file.size === 0 || file.size > MAX_AVATAR_BYTES) {
    throw new AvatarError('Ukuran foto profil harus 1 byte sampai 2 MB.', 413);
  }

  const buffer = await file.arrayBuffer();
  const detected = detectImageType(new Uint8Array(buffer));
  const declared = file.type.toLowerCase();
  const validDeclared =
    declared === '' ||
    declared === detected ||
    (detected === 'image/jpeg' && declared === 'image/jpg');

  if (!detected || !validDeclared) {
    throw new AvatarError(
      'Gunakan foto berformat JPG, PNG, atau WebP yang valid.',
      415,
    );
  }

  const bucket = avatarBucket();
  const nextPath = `users/${userId}/avatar-${randomUUID()}.${EXTENSIONS[detected]}`;

  const { error: uploadError } = await bucket.upload(nextPath, buffer, {
    contentType: detected,
    upsert: false,
  });
  if (uploadError) {
    throw new AvatarError('Foto profil belum dapat diunggah. Coba lagi.', 503);
  }

  let previousPath: string | null = null;
  try {
    previousPath = await db().transaction(async (tx) => {
      const [current] = await tx
        .select({ avatarUrl: users.avatarUrl })
        .from(users)
        .where(eq(users.id, userId))
        .for('update');
      if (!current) {
        throw new AvatarError('Akun pengguna tidak ditemukan.', 404);
      }
      await tx
        .update(users)
        .set({ avatarUrl: nextPath })
        .where(eq(users.id, userId));
      return current.avatarUrl;
    });
  } catch (error) {
    try {
      await bucket.remove([nextPath]);
    } catch {
      // Best-effort rollback cleanup
    }
    throw error;
  }

  if (isManagedStoragePath(previousPath) && previousPath !== nextPath) {
    try {
      await bucket.remove([previousPath]);
    } catch {
      // Old avatar cleanup is best-effort
    }
  }

  invalidateReadCache((key) => !key.includes(':weather:'));
  return nextPath;
}

export async function removeUserAvatar(userId: string): Promise<void> {
  const previousPath = await db().transaction(async (tx) => {
    const [current] = await tx
      .select({ avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, userId))
      .for('update');
    if (!current) {
      throw new AvatarError('Akun pengguna tidak ditemukan.', 404);
    }
    await tx
      .update(users)
      .set({ avatarUrl: null })
      .where(eq(users.id, userId));
    return current.avatarUrl;
  });

  if (isManagedStoragePath(previousPath)) {
    try {
      await avatarBucket().remove([previousPath]);
    } catch {
      // Old avatar cleanup is best-effort
    }
  }

  invalidateReadCache((key) => !key.includes(':weather:'));
}

export async function downloadUserAvatar(
  storagePath: string,
): Promise<{ bytes: ArrayBuffer; contentType: AvatarMediaType } | null> {
  const { data, error } = await avatarBucket().download(storagePath);
  if (error || !data) return null;
  const bytes = await data.arrayBuffer();
  const contentType = contentTypeFromPath(storagePath, data.type);
  return { bytes, contentType };
}
