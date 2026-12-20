import Link from 'next/link';
import type { ReactNode } from 'react';
import { authConfig } from '@/server/auth/config';

const notices: Record<string, string> = {
  unavailable: 'Layanan akun belum dikonfigurasi.',
  invalid: 'Periksa kembali data yang Anda masukkan.',
  invalid_link: 'Tautan sudah kedaluwarsa atau tidak dapat digunakan.',
  failed: 'Permintaan belum berhasil. Coba lagi.',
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
}: {
  title: string;
  notice?: string;
  children: ReactNode;
  action: (form: FormData) => Promise<void>;
  submit: string;
  links?: { url: string; label: string }[];
}) {
  const available = Boolean(authConfig());
  return (
    <section className="wrap block-space reading">
      <h1 className="headline">{title}</h1>
      {notice && notices[notice] && <p role="status">{notices[notice]}</p>}
      {available ? (
        <form action={action} className="mt-8 grid max-w-md gap-4">
          {children}
          <button className="pill justify-self-start">{submit}</button>
        </form>
      ) : (
        <p role="status">{notices.unavailable}</p>
      )}
      <div className="mt-6 flex flex-wrap gap-5">
        {links?.map(({ url, label }) => (
          <Link className="underline underline-offset-4" key={url} href={url}>
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Field({
  label,
  name,
  type = 'text',
  autoComplete,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  minLength?: number;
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
        required
      />
    </label>
  );
}
