import Link from 'next/link';
import type { ReactNode } from 'react';
import { authConfig } from '@/server/auth/config';
import { AccountAccess } from './account-access';

const notices: Record<string, string> = {
  unavailable: 'Layanan akun belum dikonfigurasi.',
  invalid: 'Periksa kembali data yang Anda masukkan.',
  invalid_link: 'Tautan sudah kedaluwarsa atau tidak dapat digunakan.',
  failed: 'Permintaan belum berhasil. Coba lagi.',
  login_limit: 'Terlalu banyak percobaan masuk. Coba lagi nanti.',
  account_inactive: 'Akun belum aktif atau telah dinonaktifkan.',
  email_limit:
    'Batas pengiriman email verifikasi tercapai. Periksa kotak masuk dan folder spam. Jika belum ada email, coba daftar lagi nanti.',
  email_restricted:
    'Layanan email belum mengizinkan pengiriman ke alamat ini. Hubungi admin AgriNara.',
  check_email: 'Periksa email Anda untuk melanjutkan.',
  password_saved: 'Kata sandi diperbarui. Silakan masuk kembali.',
};

export function AuthForm({
  title,
  notice,
  children,
  action,
  submit,
  links,
  description,
  afterForm,
}: {
  title: string;
  notice?: string;
  children: ReactNode;
  action: (form: FormData) => Promise<void>;
  submit: string;
  links?: { url: string; label: string }[];
  description?: string;
  afterForm?: ReactNode;
}) {
  const available = Boolean(authConfig());
  return (
    <AccountAccess>
      <h1>{title}</h1>
      {description && <p className="account-description">{description}</p>}
      {notice && Object.hasOwn(notices, notice) && (
        <p role="status">{notices[notice]}</p>
      )}
      {available ? (
        <form action={action} className="mt-6 grid gap-4">
          {children}
          <button className="pill">{submit}</button>
        </form>
      ) : (
        <p role="status">{notices.unavailable}</p>
      )}
      {links && (
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
          {links.map(({ url, label }) => (
            <Link className="underline underline-offset-4" key={url} href={url}>
              {label}
            </Link>
          ))}
        </div>
      )}
      {afterForm}
    </AccountAccess>
  );
}

export function Field({
  label,
  name,
  type = 'text',
  autoComplete,
  minLength,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  minLength?: number;
  defaultValue?: string;
}) {
  return (
    <label className="grid gap-1 font-medium">
      {label}
      <input
        className="rounded-lg border border-slate-400 bg-white px-3 py-2"
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={type === 'password' ? 72 : 254}
        defaultValue={defaultValue}
        required
      />
    </label>
  );
}
