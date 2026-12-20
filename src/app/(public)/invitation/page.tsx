import Link from 'next/link';
import { verifiedUser } from '@/server/auth/access';
import { tokenDetails } from '@/server/services/activation';
import { OperationForm } from '@/features/operations/form';
import { Field } from '../auth-form';

export const metadata = { title: 'Aktivasi akun', referrer: 'same-origin' };

export default async function InvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const invite = typeof token === 'string' ? await tokenDetails(token) : null;
  const identity = invite?.pending ? null : await verifiedUser();
  return (
    <section className="wrap block-space reading">
      <h1 className="headline">Aktivasi akun</h1>
      {invite && (
        <p>
          {invite.company} ·{' '}
          {invite.role === 'FARMER' ? 'Petani' : 'Petugas lapangan'}
        </p>
      )}
      {!invite ? (
        <p role="alert">
          Tautan tidak berlaku. Hubungi admin perusahaan untuk mendapat tautan
          baru.
        </p>
      ) : invite.pending || identity?.email?.toLowerCase() === invite.email ? (
        <OperationForm
          url="/api/v1/auth/accept-invitation"
          label={invite.pending ? 'Aktifkan akun' : 'Konfirmasi akses'}
          destination="/workspace"
          fixed={{ token }}
        >
          {invite.pending && (
            <Field
              label="Buat kata sandi"
              name="password"
              type="password"
              minLength={8}
              autoComplete="new-password"
            />
          )}
          {!invite.managed && (
            <>
              <Field label="Nama lengkap" name="fullName" autoComplete="name" />
              <label className="grid gap-1">
                Alamat (wajib untuk petani)
                <input
                  name="address"
                  maxLength={250}
                  className="rounded-lg border p-2"
                />
              </label>
            </>
          )}
        </OperationForm>
      ) : (
        <>
          <p>
            Masuk dengan email tujuan aktivasi, lalu buka kembali tautan ini.
          </p>
          <Link className="pill mt-4" href="/login">
            Masuk
          </Link>
        </>
      )}
    </section>
  );
}
