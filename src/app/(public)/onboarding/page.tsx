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
  const metaFullName =
    typeof identity.user_metadata.full_name === 'string'
      ? identity.user_metadata.full_name
      : undefined;
  const metaOrgName =
    typeof identity.user_metadata.organization_name === 'string'
      ? identity.user_metadata.organization_name
      : undefined;
  const metaPhone =
    typeof identity.user_metadata.phone === 'string'
      ? identity.user_metadata.phone
      : undefined;
  const metaAddress =
    typeof identity.user_metadata.address === 'string'
      ? identity.user_metadata.address
      : undefined;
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
            <Field
              label="Nama lengkap"
              name="fullName"
              autoComplete="name"
              defaultValue={metaFullName}
            />
            <Field
              label="Nama perusahaan"
              name="name"
              autoComplete="organization"
              defaultValue={metaOrgName}
            />
            <Field label="Industri" name="industry" />
            <Field
              label="Alamat usaha"
              name="address"
              autoComplete="street-address"
              defaultValue={metaAddress}
            />
            <button className="pill">Buat ruang kerja</button>
          </form>
        )}
        {kind !== 'company' && (
          <form action={onboard} className="grid gap-4">
            <h2>Kios</h2>
            <input type="hidden" name="kind" value="supplier" />
            <Field
              label="Nama lengkap"
              name="fullName"
              autoComplete="name"
              defaultValue={metaFullName}
            />
            <Field
              label="Nama kios"
              name="name"
              autoComplete="organization"
              defaultValue={metaOrgName}
            />
            <Field
              label="Alamat kios"
              name="address"
              autoComplete="street-address"
              defaultValue={metaAddress}
            />
            <Field
              label="Telepon"
              name="phone"
              type="tel"
              autoComplete="tel"
              defaultValue={metaPhone}
            />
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
