import { redirect } from 'next/navigation';
import { profile, verifiedUser } from '@/server/auth/access';
import { logout, onboard } from '@/server/auth/actions';
import { Field } from '../auth-form';

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const identity = await verifiedUser();
  if (!identity) redirect('/login');
  if (await profile()) redirect('/workspace');
  const kind = identity.user_metadata.registration_kind;
  const { notice } = await searchParams;
  return (
    <section className="wrap block-space reading">
      <h1 className="headline">Siapkan profil usaha</h1>
      {notice && <p role="status">Periksa data yang Anda masukkan.</p>}
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        {kind !== 'supplier' && (
          <form action={onboard} className="grid content-start gap-4">
            <h2>Perusahaan</h2>
            <input type="hidden" name="kind" value="company" />
            <Field label="Nama lengkap" name="fullName" autoComplete="name" />
            <Field
              label="Nama perusahaan"
              name="name"
              autoComplete="organization"
            />
            <Field label="Industri" name="industry" />
            <Field
              label="Alamat usaha"
              name="address"
              autoComplete="street-address"
            />
            <button className="pill">Buat ruang kerja</button>
          </form>
        )}
        {kind !== 'company' && (
          <form action={onboard} className="grid gap-4">
            <h2>Kios</h2>
            <input type="hidden" name="kind" value="supplier" />
            <Field label="Nama lengkap" name="fullName" autoComplete="name" />
            <Field label="Nama kios" name="name" autoComplete="organization" />
            <Field
              label="Alamat kios"
              name="address"
              autoComplete="street-address"
            />
            <Field label="Telepon" name="phone" type="tel" autoComplete="tel" />
            <Field label="Lintang (desimal)" name="latitude" />
            <Field label="Bujur (desimal)" name="longitude" />
            <button className="pill">Daftarkan kios</button>
          </form>
        )}
      </div>
      <form action={logout}>
        <button className="mt-8 underline">Keluar</button>
      </form>
    </section>
  );
}
