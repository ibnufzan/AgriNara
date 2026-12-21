import Link from 'next/link';
import { Bell, LayoutGrid, ShieldCheck, Store } from 'lucide-react';
import { PartnershipMap } from '@/components/maps/partnership-map';
import { PartnershipStatusBadge } from '@/features/supplier/badges';
import { supplierContext, supplierCounts } from '@/features/supplier/data';
import { ProfileEditForm } from '@/features/operations/profile-form';

type SettingsSection = 'profile' | 'security' | 'notifications' | 'integrations';

export default async function SupplierProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { account, supplier, partnerships, scope } = await supplierContext();
  const { unreadNotifications: unreadCount } = await supplierCounts(scope);

  const rawSection = (await searchParams).section;
  const activeSection: SettingsSection =
    rawSection === 'security' ||
    rawSection === 'notifications' ||
    rawSection === 'integrations'
      ? rawSection
      : 'profile';

  const initials =
    supplier.name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'KM';

  const root = '/supplier/dashboard/profile';

  return (
    <>
      <div className="title">
        <div>
          <h1>Pengaturan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola profil kios, akun, dan preferensi sistem.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Menu pengaturan kios"
          className="panel flex flex-col gap-1 !p-3 max-[760px]:!flex max-[760px]:!flex-col"
        >
          {[
            ['profile', 'Profil Kios', Store],
            ['security', 'Akun & Keamanan', ShieldCheck],
            ['notifications', 'Notifikasi', Bell],
            ['integrations', 'Integrasi Sistem', LayoutGrid],
          ].map(([key, label, Icon]) => {
            const sectionKey = key as SettingsSection;
            const isCurrent = activeSection === sectionKey;
            const NavIcon = Icon as typeof Store;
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
                  <h2>Profil Kios</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Identitas kios tani mitra dan alamat operasional Anda.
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
                    {initials}
                  </div>
                  <small className="text-xs text-[#3b4a58]">Kios Mitra</small>
                </div>

                <dl className="space-y-3">
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Nama Kios
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {supplier.name}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Pemilik
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {account.fullName}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      No. Telepon
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719] tabular-nums">
                      {supplier.phone ?? account.phone ?? 'Belum dicatat'}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[136px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Alamat
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {supplier.address ?? 'Belum dicatat'}
                    </dd>
                  </div>
                </dl>
              </div>

              {Number.isFinite(Number(supplier.latitude)) &&
                Number.isFinite(Number(supplier.longitude)) && (
                  <div className="space-y-2 border-t border-[#dce5f0] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#101719]">
                        Lokasi Kios di Peta (OpenStreetMap)
                      </h3>
                      <span className="text-xs text-[#3b4a58] tabular-nums">
                        {supplier.latitude}, {supplier.longitude}
                      </span>
                    </div>
                    <PartnershipMap
                      farms={[
                        {
                          id: supplier.id,
                          name: supplier.name,
                          latitude: Number(supplier.latitude),
                          longitude: Number(supplier.longitude),
                          subtitle: supplier.address,
                          badge: 'Kios Mitra',
                        },
                      ]}
                      heightClass="h-[240px]"
                    />
                  </div>
                )}

              <ProfileEditForm
                initialFullName={account.fullName}
                initialPhone={supplier.phone ?? account.phone}
                initialAddress={supplier.address}
                initialLatitude={supplier.latitude}
                initialLongitude={supplier.longitude}
                initialSupplierName={supplier.name}
                showAddress
                showCoordinates
                showSupplierName
                submitLabel="Simpan profil kios"
              />
            </>
          )}

          {activeSection === 'security' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Akun &amp; Keamanan</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Kelola akses masuk dan pemulihan kata sandi akun kios Anda.
                </small>
              </div>
              <p className="text-sm leading-relaxed text-[#3b4a58]">
                Akun Anda masuk menggunakan email{' '}
                <strong className="text-[#101719]">{account.email}</strong>{' '}
                melalui autentikasi Supabase.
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
                  Notifikasi pesanan masuk, peringatan stok menipis, dan
                  penyelesaian settlement dikirim otomatis ke kotak masuk Anda.
                </small>
              </div>
              <p className="text-sm text-[#3b4a58]">
                Saat ini terdapat{' '}
                <strong className="text-[#101719] tabular-nums">
                  {unreadCount}
                </strong>{' '}
                notifikasi belum dibaca.
              </p>
              <Link
                href="/supplier/dashboard/notifications"
                className="primary min-h-[44px] hover:no-underline"
              >
                Buka kotak masuk notifikasi
              </Link>
            </>
          )}

          {activeSection === 'integrations' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Integrasi Kemitraan Perusahaan</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Daftar perusahaan mitra yang terhubung dengan katalog kios
                  Anda.
                </small>
              </div>
              {!partnerships.length ? (
                <p className="text-sm text-[#3b4a58]">
                  Belum ada perusahaan mitra yang terhubung. Berikan email{' '}
                  <strong className="text-[#101719]">{account.email}</strong>{' '}
                  kepada admin perusahaan untuk menautkan kios Anda.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {partnerships.map((p) => (
                    <li
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-4 py-3"
                    >
                      <div>
                        <strong className="text-sm text-[#101719]">
                          {p.companyName}
                        </strong>
                        {p.address && (
                          <div className="mt-0.5 text-xs text-[#3b4a58]">
                            {p.address}
                          </div>
                        )}
                      </div>
                      <PartnershipStatusBadge status={p.partnershipStatus} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </section>
      </div>
    </>
  );
}
