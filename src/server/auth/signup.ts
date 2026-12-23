import 'server-only';

import { z } from 'zod';
import { authClient } from './client';
import { appUrl } from './config';
import { ContractError } from '@/server/services/contracts';

const optionalText = z.preprocess(
  (value) =>
    typeof value === 'string' && value.trim() === '' ? undefined : value,
  z.string().trim().max(240).optional(),
);

const credentials = z
  .object({
    email: z
      .email()
      .max(254)
      .transform((value) => value.toLowerCase()),
    password: z.string().min(8).max(72),
    confirmPassword: optionalText,
    fullName: optionalText,
    organizationName: optionalText,
    phone: optionalText,
    address: optionalText,
    province: optionalText,
    regency: optionalText,
    district: optionalText,
    village: optionalText,
  })
  .refine(
    (data) => !data.confirmPassword || data.password === data.confirmPassword,
    {
      message: 'Konfirmasi kata sandi tidak cocok.',
      path: ['confirmPassword'],
    },
  );

export type PublicRole = 'company' | 'supplier';

export async function signUpPublic(role: PublicRole, input: unknown) {
  const data = credentials.parse(input);
  const client = await authClient();
  if (!client)
    throw new ContractError('Layanan akun belum dikonfigurasi.', 503);

  const fullAddress = [
    data.address,
    data.village,
    data.district,
    data.regency,
    data.province,
  ]
    .filter(Boolean)
    .join(', ');

  const metadata: Record<string, string> = {
    registration_kind: role,
  };
  if (data.fullName) metadata.full_name = data.fullName;
  if (data.organizationName) metadata.organization_name = data.organizationName;
  if (data.phone) metadata.phone = data.phone;
  if (fullAddress) metadata.address = fullAddress;
  if (data.province) metadata.province = data.province;

  const { data: result, error } = await client.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      emailRedirectTo: appUrl('/auth/confirm').href,
      data: metadata,
    },
  });
  if (error?.code === 'user_already_exists') {
    throw new ContractError(
      'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
      409,
    );
  }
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

  if (
    result.user &&
    Array.isArray(result.user.identities) &&
    result.user.identities.length === 0
  ) {
    throw new ContractError(
      'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
      409,
    );
  }

  return {
    verified: Boolean(result.session),
    user: result.user,
  };
}
