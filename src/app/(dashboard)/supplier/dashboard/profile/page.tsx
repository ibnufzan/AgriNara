import {
  supplierContext,
  supplierPartnerships,
  supplierUnreadCount,
} from '@/features/supplier/data';
import {
  SupplierProfileClient,
  type SupplierSettingsSection,
} from '@/features/supplier/profile-client';

export default async function SupplierProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { account, supplier, scope } = await supplierContext();
  const [partnerships, unreadCount, params] = await Promise.all([
    supplierPartnerships(supplier.id),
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
        partnerships={partnerships.map((p) => ({
          id: p.id,
          companyName: p.companyName,
          address: p.address,
          partnershipStatus: p.partnershipStatus,
        }))}
      />
    </>
  );
}
