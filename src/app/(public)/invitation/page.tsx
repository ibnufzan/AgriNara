import Link from 'next/link';
import { verifiedUser } from '@/server/auth/access';
import { OperationForm } from '@/features/operations/form';
import { Field } from '../auth-form';

export default async function InvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const identity = await verifiedUser();
  return (
    <section className="wrap block-space reading">
      <h1 className="headline">Undangan kemitraan</h1>
      {!token ||
      typeof token !== 'string' ||
      !/^[a-zA-Z0-9_-]{43}$/.test(token) ? (
        <p role="alert">Tautan undangan tidak valid.</p>
      ) : identity ? (
        <OperationForm
          url="/api/v1/auth/accept-invitation"
          label="Terima undangan"
          destination="/workspace"
          fixed={{ token }}
        >
          <Field label="Nama lengkap" name="fullName" autoComplete="name" />
          <label className="grid gap-1">
            Alamat (wajib untuk petani)
            <input
              name="address"
              maxLength={250}
              className="rounded-lg border p-2"
            />
          </label>
        </OperationForm>
      ) : (
        <>
          <p>
            Buat akun atau masuk dengan email tujuan undangan, lalu buka kembali
            tautan ini.
          </p>
          <Link className="pill mt-4" href="/login">
            Masuk
          </Link>{' '}
          <Link className="pill mt-4" href="/register">
            Daftar
          </Link>
        </>
      )}
    </section>
  );
}
