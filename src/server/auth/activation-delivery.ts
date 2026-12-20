import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { appUrl } from './config';
import { ContractError } from '@/server/services/contracts';

export type ActivationProvider = {
  createAccount(email: string): Promise<string>;
  setFirstPassword(id: string, password: string): Promise<void>;
  sendEmail(email: string, token: string, id: string): Promise<boolean>;
};

function adminAuth() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) {
    throw new ContractError('Layanan aktivasi belum dikonfigurasi.', 503);
  }
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          signal: AbortSignal.timeout(10000),
        }),
    },
  }).auth.admin;
}

export function activationProvider(): ActivationProvider {
  return {
    async createAccount(email) {
      const { data, error } = await adminAuth().createUser({
        email,
        email_confirm: false,
        app_metadata: { agrinara_managed_activation: true },
      });
      if (error || !data.user) {
        throw new ContractError('Akun Supabase belum dapat disiapkan.', 503);
      }
      return data.user.id;
    },
    async setFirstPassword(id, password) {
      const { error } = await adminAuth().updateUserById(id, {
        password,
        email_confirm: true,
        app_metadata: { agrinara_managed_activation: false },
      });
      if (error) {
        throw new ContractError('Kata sandi belum tersimpan. Coba lagi.', 503);
      }
    },
    async sendEmail(email, token, id) {
      const key = process.env.RESEND_API_KEY;
      const from = process.env.ACTIVATION_EMAIL_FROM;
      if (!key || !from) {
        throw new ContractError(
          'Pengiriman email aktivasi belum dikonfigurasi.',
          503,
        );
      }
      const link = appUrl('/invitation?token=' + token);
      try {
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: 'Bearer ' + key,
            'Content-Type': 'application/json',
            'Idempotency-Key': 'agrinara-activation-' + id,
          },
          body: JSON.stringify({
            from,
            to: [email],
            subject: 'Aktivasi akun AgriNara',
            text: [
              'Perusahaan Anda telah menyiapkan akses AgriNara.',
              'Buka tautan berikut untuk mengaktifkan atau mengonfirmasi akses:',
              link.href,
              'Tautan berlaku selama 24 jam dan hanya dapat digunakan sekali.',
            ].join('\n\n'),
          }),
          signal: AbortSignal.timeout(10000),
        });
        return response.ok;
      } catch {
        return false;
      }
    },
  };
}

export function requireActivationConfiguration() {
  adminAuth();
  if (!process.env.RESEND_API_KEY || !process.env.ACTIVATION_EMAIL_FROM) {
    throw new ContractError(
      'Pengiriman email aktivasi belum dikonfigurasi.',
      503,
    );
  }
}
