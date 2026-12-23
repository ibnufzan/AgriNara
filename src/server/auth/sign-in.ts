import 'server-only';

import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { users } from '@/db/schema/identity';
import { ContractError } from '@/server/services/contracts';
import { resolveWorkspaceDestination } from './access';
import { authClient } from './client';
import { provisionAccountFromMetadata } from './provision';

const credentials = z.object({
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(72),
});

export async function signIn(input: unknown) {
  const data = credentials.parse(input);
  const client = await authClient();
  if (!client) throw new ContractError('Layanan akun belum dikonfigurasi.', 503);

  const { data: login, error } = await client.auth.signInWithPassword(data);
  if (error?.status === 429) {
    throw new ContractError(
      'Terlalu banyak percobaan masuk. Coba lagi nanti.',
      429,
    );
  }
  if (error && (!error.status || error.status >= 500)) {
    throw new ContractError('Layanan akun sedang tidak tersedia.', 503);
  }
  if (error || !login.user) {
    throw new ContractError('Email atau kata sandi tidak valid.', 401);
  }

  try {
    const [account] = await db()
      .select({
        status: users.status,
        activationPending: users.activationPending,
      })
      .from(users)
      .where(eq(users.id, login.user.id));
    if (
      !login.user.email_confirmed_at ||
      account?.status === 'inactive' ||
      account?.activationPending ||
      (!account && login.user.app_metadata.agrinara_managed_activation)
    ) {
      throw new ContractError('Akun belum aktif atau telah dinonaktifkan.', 403);
    }
    if (!account) {
      const provisioned = await provisionAccountFromMetadata(login.user);
      if (provisioned) {
        return await resolveWorkspaceDestination(login.user.id);
      }
    }
    return await resolveWorkspaceDestination(login.user.id, account ?? null);
  } catch (error) {
    await client.auth.signOut({ scope: 'local' });
    throw error;
  }
}
