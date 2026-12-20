import Link from 'next/link';
import { registerCompany, registerSupplier } from '@/server/auth/actions';
import { AccountAccess, AccountOptions } from '../account-access';
import { AuthForm, Field } from '../auth-form';

export const metadata = { title: 'Daftar AgriNara' };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; kind?: string }>;
}) {
  const { notice, kind } = await searchParams;
  if (kind !== 'company' && kind !== 'supplier') {
    return (
      <AccountAccess>
        <h1>Daftar di AgriNara</h1>
        <p className="account-description mb-6">
          Pilih jenis akun sesuai usaha Anda.
        </p>
        <AccountOptions />
        <p className="mt-7 text-sm">
          Sudah punya akun?{' '}
          <Link className="font-semibold underline underline-offset-4" href="/login">
            Masuk
          </Link>
        </p>
      </AccountAccess>
    );
  }

  const company = kind === 'company';
  if (notice === 'check_email') {
    return (
      <AccountAccess>
        <h1>Periksa email Anda</h1>
        <p role="status">
          Buka tautan verifikasi di email untuk melengkapi profil{' '}
          {company ? 'perusahaan' : 'kios'} Anda.
        </p>
        <Link href="/login" className="pill mt-6">Kembali ke halaman masuk</Link>
      </AccountAccess>
    );
  }

  return (
    <AuthForm
      key={kind}
      title={company ? 'Daftar perusahaan (pabrik)' : 'Daftar kios'}
      description={
        company
          ? 'Gunakan email Anda sebagai admin perusahaan.'
          : 'Gunakan email Anda sebagai pengelola kios.'
      }
      notice={notice}
      action={company ? registerCompany : registerSupplier}
      submit={company ? 'Buat akun perusahaan' : 'Buat akun kios'}
      links={[
        { url: '/register', label: 'Ganti jenis akun' },
        { url: '/login', label: 'Sudah punya akun? Masuk' },
      ]}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Kata sandi (minimal 8 karakter)"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
    </AuthForm>
  );
}
