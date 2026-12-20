import 'server-only';

import { z } from 'zod';
import { authClient } from './client';
import { ContractError } from '@/server/services/contracts';

const credentials = z.object({
  email: z
    .email()
    .max(254)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
});
export type PublicRole = 'company' | 'supplier';

export async function signUpPublic(role: PublicRole, input: unknown) {
  const data = credentials.parse(input);
  const client = await authClient();
  if (!client)
    throw new ContractError('Layanan akun belum dikonfigurasi.', 503);
  const { data: result, error } = await client.auth.signUp({
    ...data,
    options: { data: { registration_kind: role } },
  });
  if (error?.code === 'over_email_send_rate_limit') {
    throw new ContractError(
      'Batas pengiriman email verifikasi tercapai. Coba lagi nanti.',
      429,
    );
  }
  if (error?.code === 'email_address_not_authorized') {
    throw new ContractError(
      'Layanan email belum mengizinkan alamat ini. Hubungi admin AgriNara.',
      403,
    );
  }
  if (error) throw new ContractError('Pendaftaran belum berhasil.', 400);
  return { verified: Boolean(result.session) };
}
