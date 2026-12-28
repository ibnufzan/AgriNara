import { Suspense } from 'react';
import { PartnershipStatusBadge } from '@/features/supplier/badges';
import {
  supplierContext,
  supplierPartnerships,
  supplierUnreadCount,
} from '@/features/supplier/data';
import {
  SupplierProfileClient,
  type SupplierSettingsSection,
} from '@/features/supplier/profile-client';
import { profileAvatarHref } from '@/server/services/profile-avatar';

async function SupplierPartnershipsList({
  supplierId,
  email,
}: {
  supplierId: string;
  email: string;
}) {
  const partnerships = await supplierPartnerships(supplierId);
  if (!partnerships.length) {
    return (
      <p className="text-sm text-[#3b4a58]">
        Belum ada perusahaan mitra yang terhubung. Berikan email{' '}
        <strong className="text-[#101719]">{email}</strong> kepada admin
        perusahaan untuk menautkan kios Anda.
      </p>
    );
  }
  return (
    <ul className="space-y-2.5">
      {partnerships.map((p) => (
        <li
          key={p.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-4 py-3"
        >
          <div>
            <strong className="text-sm text-[#101719]">{p.companyName}</strong>
            {p.address && (
              <div className="mt-0.5 text-xs text-[#3b4a58]">{p.address}</div>
            )}
          </div>
          <PartnershipStatusBadge status={p.partnershipStatus} />
        </li>
      ))}
    </ul>
  );
}

export default async function SupplierProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { account, supplier, scope } = await supplierContext();
  const [unreadCount, params] = await Promise.all([
    supplierUnreadCount(scope),
    searchParams,
  ]);

  const rawSection = params.section;
  const initialSection: SupplierSettingsSection =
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

      <SupplierProfileClient
        initialSection={initialSection}
        initials={initials}
        account={{
          fullName: account.fullName,
          email: account.email,
          phone: account.phone,
          avatarUrl: profileAvatarHref(account.avatarUrl),
        }}
        supplier={{
          id: supplier.id,
          name: supplier.name,
          phone: supplier.phone,
          address: supplier.address,
          latitude: supplier.latitude,
          longitude: supplier.longitude,
        }}
        unreadCount={unreadCount}
        integrationsSlot={
          <Suspense
            fallback={
              <p className="text-sm text-[#3b4a58]">
                Memuat daftar kemitraan...
              </p>
            }
          >
            <SupplierPartnershipsList
              supplierId={supplier.id}
              email={account.email}
            />
          </Suspense>
        }
      />
    </>
  );
}
