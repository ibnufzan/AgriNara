import 'server-only';

import { createClient } from '@supabase/supabase-js';
import { appUrl } from './config';
import { ContractError } from '@/server/services/contracts';

export type ActivationProvider = {
  createAccount(email: string): Promise<string>;
  setFirstPassword(id: string, password: string): Promise<void>;
  sendEmail(email: string, token: string, id: string): Promise<boolean>;
};

function parseSender(from: string) {
  const match = from.trim().match(/^(.+?)\s*<([^<>]+)>$/);
  if (match) {
    return {
      name: match[1].trim().replace(/^["']|["']$/g, '') || 'AgriNara',
      email: match[2].trim(),
    };
  }
  return { name: 'AgriNara', email: from.trim() };
}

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
      const brevoKey = process.env.BREVO_API_KEY?.trim();
      const from = process.env.ACTIVATION_EMAIL_FROM?.trim();
      if (!from || !brevoKey) {
        throw new ContractError(
          'Pengiriman email aktivasi belum dikonfigurasi.',
          503,
        );
      }
      const link = appUrl('/invitation?token=' + token);
      const subject = 'Aktivasi akun AgriNara';
      const textContent = [
        'Perusahaan Anda telah menyiapkan akses AgriNara.',
        'Buka tautan berikut untuk mengaktifkan atau mengonfirmasi akses:',
        link.href,
        'Tautan berlaku selama 24 jam dan hanya dapat digunakan sekali.',
      ].join('\n\n');

      try {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
          method: 'POST',
          headers: {
            'api-key': brevoKey,
            'Content-Type': 'application/json',
            accept: 'application/json',
          },
          body: JSON.stringify({
            sender: parseSender(from),
            to: [{ email }],
            subject,
            textContent,
            tags: ['agrinara-activation', id],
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
  if (!process.env.BREVO_API_KEY?.trim() || !process.env.ACTIVATION_EMAIL_FROM?.trim()) {
    throw new ContractError(
      'Pengiriman email aktivasi belum dikonfigurasi.',
      503,
    );
  }
}
