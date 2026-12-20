import Link from 'next/link';
import { registerCompany, registerSupplier } from '@/server/auth/actions';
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
      <section className="wrap block-space reading">
        <h1 className="headline">Daftar AgriNara</h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="pill" href="/register?kind=company">
            Daftar perusahaan
          </Link>
          <Link className="pill" href="/register?kind=supplier">
            Daftar kios
          </Link>
        </div>
        <p>Petugas dan petani menerima tautan aktivasi dari admin perusahaan.</p>
      </section>
    );
  }

  return (
    <AuthForm
      title={kind === 'company' ? 'Daftar perusahaan' : 'Daftar kios'}
      notice={notice}
      action={kind === 'company' ? registerCompany : registerSupplier}
      submit="Daftar"
      links={[
        { url: '/login', label: 'Sudah memiliki akun?' },
        { url: '/register', label: 'Pilih jenis akun' },
      ]}
    >
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Kata sandi"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
    </AuthForm>
  );
}
