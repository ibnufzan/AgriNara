'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Bell, LayoutGrid, ShieldCheck, Store } from 'lucide-react';
import { AvatarUploader } from '@/features/operations/avatar-uploader';
import { ProfileEditForm } from '@/features/operations/profile-form';

const PartnershipMap = dynamic(
  () =>
    import('@/components/maps/partnership-map').then((m) => m.PartnershipMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[240px] animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]" />
    ),
  },
);

export type SupplierSettingsSection =
  | 'profile'
  | 'security'
  | 'notifications'
  | 'integrations';

export function SupplierProfileClient({
  initialSection,
  initials,
  account,
  supplier,
  unreadCount,
  integrationsSlot,
}: {
  initialSection: SupplierSettingsSection;
  initials: string;
  account: {
    fullName: string;
    email: string;
    phone: string | null;
    avatarUrl: string | null;
  };
  supplier: {
    id: string;
    name: string;
    phone: string | null;
    address: string | null;
    latitude: string | null;
    longitude: string | null;
  };
  unreadCount: number;
  integrationsSlot: ReactNode;
}) {
  const [activeSection, setActiveSection] =
    useState<SupplierSettingsSection>(initialSection);

  const hasCoords =
    Number.isFinite(Number(supplier.latitude)) &&
    Number.isFinite(Number(supplier.longitude)) &&
    supplier.latitude !== null &&
    supplier.longitude !== null;

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
      <nav
        aria-label="Menu pengaturan kios"
        className="panel !mb-0 flex gap-1.5 overflow-x-auto !p-2 lg:flex-col lg:gap-1 lg:!p-3"
      >
        {(
          [
            ['profile', 'Profil Kios', Store],
            ['security', 'Akun & Keamanan', ShieldCheck],
            ['notifications', 'Notifikasi', Bell],
            ['integrations', 'Integrasi Sistem', LayoutGrid],
          ] as const
        ).map(([sectionKey, label, NavIcon]) => {
          const isCurrent = activeSection === sectionKey;
          return (
            <button
              key={sectionKey}
              type="button"
              onClick={() => setActiveSection(sectionKey)}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] border-0 px-3 py-2 text-left text-sm lg:min-h-[44px] lg:w-full lg:gap-2.5 lg:py-2.5 ' +
                (isCurrent
                  ? 'bg-[#def8e2] font-semibold text-[#08752a]'
                  : 'bg-transparent font-medium text-[#3b4a58] hover:bg-[#edf9f0] hover:text-[#101719]')
              }
            >
              <NavIcon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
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

            <div className="grid gap-6 md:grid-cols-[152px_minmax(0,1fr)] md:items-start">
              <AvatarUploader
                initialAvatarUrl={account.avatarUrl}
                initials={initials}
                name={supplier.name}
                subtitle="Kios Mitra"
              />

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

            {hasCoords && (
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
                      subtitle: supplier.address ?? undefined,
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
                Daftar perusahaan mitra yang terhubung dengan katalog kios Anda.
              </small>
            </div>
            {integrationsSlot}
          </>
        )}
      </section>
    </div>
  );
}
