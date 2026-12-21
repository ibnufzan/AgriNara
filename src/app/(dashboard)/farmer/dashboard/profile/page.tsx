import Link from 'next/link';
import { inArray } from 'drizzle-orm';
import { Bell, ShieldCheck, UserRound } from 'lucide-react';
import {
  PartnershipMap,
  type MapFarmMarker,
} from '@/components/maps/partnership-map';
import { db } from '@/db';
import { farms as farmsTable } from '@/db/schema/contracts';
import {
  farmerContext,
  farmerContractsList,
  farmerUnreadCount,
} from '@/features/farmer/data';
import { ProfileEditForm } from '@/features/operations/profile-form';

type SettingsSection = 'profile' | 'security' | 'notifications';

export default async function FarmerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { account, farmerProfile, scope } = await farmerContext();
  const [contracts, unreadCount] = await Promise.all([
    farmerContractsList(scope),
    farmerUnreadCount(scope),
  ]);

  const rawSection = (await searchParams).section;
  const activeSection: SettingsSection =
    rawSection === 'security' || rawSection === 'notifications'
      ? rawSection
      : 'profile';

  const farms = Array.from(
    new Map(
      contracts.map((row) => [
        row.farmId,
        {
          id: row.farmId,
          name: row.farm,
          area: row.area,
          address: row.address,
          company: row.company,
          officer: row.officer,
        },
      ]),
    ).values(),
  );

  const farmIds = farms.map((farm) => farm.id);
  const farmCoords = farmIds.length
    ? await db()
        .select({
          id: farmsTable.id,
          latitude: farmsTable.latitude,
          longitude: farmsTable.longitude,
        })
        .from(farmsTable)
        .where(inArray(farmsTable.id, farmIds))
    : [];
  const coordMap = new Map(farmCoords.map((row) => [row.id, row]));

  const farmMarkers: MapFarmMarker[] = farms
    .map((farm) => {
      const coord = coordMap.get(farm.id);
      if (!coord) return null;
      const lat = Number(coord.latitude);
      const lng = Number(coord.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        id: farm.id,
        name: `${farm.name} (${farm.area} Ha)`,
        latitude: lat,
        longitude: lng,
        subtitle: farm.address,
        badge: farm.company,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const initials = account.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  const root = '/farmer/dashboard/profile';

  return (
    <>
      <div className="title">
        <div>
          <h1>Pengaturan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola informasi akun dan preferensi aplikasi AgriNara Anda.
          </p>
        </div>
      </div>

      {/* 2-column settings shell matching Image 2 (#9) */}
      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Menu pengaturan petani"
          className="panel flex flex-col gap-1 !p-3 max-[760px]:!flex max-[760px]:!flex-col"
        >
          {[
            ['profile', 'Profil Saya', UserRound],
            ['security', 'Keamanan', ShieldCheck],
            ['notifications', 'Notifikasi', Bell],
          ].map(([key, label, Icon]) => {
            const sectionKey = key as SettingsSection;
            const isCurrent = activeSection === sectionKey;
            const NavIcon = Icon as typeof UserRound;
            return (
              <Link
                key={sectionKey}
                href={
                  sectionKey === 'profile'
                    ? root
                    : `${root}?section=${sectionKey}`
                }
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  'flex min-h-[44px] items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm hover:no-underline ' +
                  (isCurrent
                    ? 'bg-[#def8e2] font-semibold text-[#08752a]'
                    : 'font-medium text-[#3b4a58] hover:bg-[#edf9f0] hover:text-[#101719]')
                }
              >
                <NavIcon size={18} aria-hidden="true" />
                <span>{label as string}</span>
              </Link>
            );
          })}
        </nav>

        <section className="panel space-y-5">
          {activeSection === 'profile' && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dce5f0] pb-4">
                <div>
                  <h2>Profil Saya</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Informasi identitas akun petani mitra dan daftar lahan Anda.
                  </small>
                </div>
                <span className="inline-flex rounded-full bg-[#def8e2] px-3 py-1 text-xs font-semibold text-[#08752a]">
                  Aktif
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-[120px_minmax(0,1fr)] md:items-start">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div
                    aria-hidden="true"
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#bfe8c7] bg-[#def8e2] text-2xl font-bold text-[#08752a]"
                  >
                    {initials || 'PT'}
                  </div>
                  <small className="text-xs text-[#3b4a58]">
                    Petani Mitra
                    {farmerProfile?.farmerCode
                      ? ` · ${farmerProfile.farmerCode}`
                      : ''}
                  </small>
                </div>

                <dl className="space-y-3">
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Nama Lengkap
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {account.fullName}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Email Terdaftar
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {account.email}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      No. Telepon
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719] tabular-nums">
                      {account.phone ?? 'Belum dicatat'}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Alamat
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {farmerProfile?.address ?? 'Belum dicatat'}
                    </dd>
                  </div>
                </dl>
              </div>

              {farms.length > 0 && (
                <div className="border-t border-[#dce5f0] pt-4">
                  <h3 className="mb-2 text-sm font-semibold text-[#101719]">
                    Lahan Kemitraan Terdaftar
                  </h3>
                  {farmMarkers.length > 0 && (
                    <div className="mb-3">
                      <PartnershipMap
                        farms={farmMarkers}
                        heightClass="h-[240px]"
                      />
                    </div>
                  )}
                  <ul className="divide-y divide-[#dce5f0]">
                    {farms.map((farm) => (
                      <li key={farm.id} className="py-3 text-xs">
                        <strong className="text-sm text-[#101719]">
                          {farm.name} ({farm.area} Ha)
                        </strong>
                        <div className="mt-0.5 text-[#3b4a58]">
                          {farm.address}
                        </div>
                        <div className="mt-0.5 text-[#3b4a58]">
                          Mitra: {farm.company} · Petugas:{' '}
                          {farm.officer ?? 'Belum ditugaskan'}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ProfileEditForm
                initialFullName={account.fullName}
                initialPhone={account.phone}
                initialAddress={farmerProfile?.address ?? ''}
                showAddress={Boolean(farmerProfile)}
              />
            </>
          )}

          {activeSection === 'security' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Keamanan Akun</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Kelola akses masuk dan pemulihan kata sandi akun petani Anda.
                </small>
              </div>
              <p className="text-sm leading-relaxed text-[#3b4a58]">
                Akun Anda masuk menggunakan email{' '}
                <strong className="text-[#101719]">{account.email}</strong>{' '}
                melalui autentikasi Supabase. Untuk mengganti kata sandi,
                gunakan tautan pemulihan kata sandi di bawah ini.
              </p>
              <Link
                href="/forgot-password"
                className="secondary min-h-[44px] hover:no-underline"
              >
                Atur ulang kata sandi
              </Link>
            </>
          )}

          {activeSection === 'notifications' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Preferensi Notifikasi</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Notifikasi kontrak baru, hasil verifikasi laporan, dan voucher
                  pengambilan barang dikirim otomatis ke kotak masuk Anda.
                </small>
              </div>
              <p className="text-sm text-[#3b4a58]">
                Saat ini terdapat{' '}
                <strong className="text-[#101719] tabular-nums">
                  {unreadCount}
                </strong>{' '}
                notifikasi yang belum dibaca.
              </p>
              <Link
                href="/farmer/dashboard/notifications"
                className="primary min-h-[44px] hover:no-underline"
              >
                Buka kotak masuk notifikasi
              </Link>
            </>
          )}
        </section>
      </div>
    </>
  );
}
