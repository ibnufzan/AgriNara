import { notFound } from 'next/navigation';
import {
  companyFarmerCrops,
  companyFarmersDirectory,
  companyOfficersDirectory,
  companySettingsProfile,
  companySupplierDirectory,
  companySupplierMetrics,
  companyUnreadCount,
} from '@/features/company/data';
import {
  FarmersView,
  OfficersView,
  SettingsView,
  SuppliersView,
  type FarmerViewItem,
  type InvitationViewItem,
  type KioskViewItem,
  type OfficerViewItem,
} from '@/features/company/partners-client';
import { profile } from '@/server/auth/access';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';
import { managedInvitations } from '@/server/services/activation';
import { profileAvatarHref } from '@/server/services/profile-avatar';

function formatInvitations(
  activation: Awaited<ReturnType<typeof managedInvitations>>,
  now: Date,
): InvitationViewItem[] {
  return activation.map((item) => ({
    id: item.id,
    fullName: item.fullName,
    email: item.email,
    role: item.role,
    accepted: Boolean(item.acceptedAt),
    statusLabel: item.acceptedAt
      ? 'Aktif'
      : item.expiresAt < now
        ? 'Tautan kedaluwarsa'
        : item.sentAt
          ? 'Menunggu konfirmasi'
          : 'Email belum terkirim',
  }));
}

export default async function Partners({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const { view } = await searchParams;
  const screen =
    view === 'farmers' ||
    view === 'officers' ||
    view === 'suppliers' ||
    view === 'settings'
      ? view
      : 'farmers';

  if (screen === 'settings') {
    const [company, account, unreadCount] = await Promise.all([
      companySettingsProfile(companyId),
      profile(),
      companyUnreadCount(companyId, userId),
    ]);
    if (!company) notFound();

    return (
      <SettingsView
        companyId={companyId}
        company={{
          name: company.name,
          industry: company.industry,
          email: company.email,
          phone: company.phone,
          address: company.address,
          latitude: company.latitude,
          longitude: company.longitude,
        }}
        admin={{
          fullName: account?.fullName ?? 'Admin Perusahaan',
          email: account?.email ?? company.email,
          avatarUrl: profileAvatarHref(account?.avatarUrl),
        }}
        unreadCount={unreadCount}
        aiConfigured={Boolean(
          process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_MODEL?.trim(),
        )}
      />
    );
  }

  if (screen === 'suppliers') {
    const [kiosks, metrics] = await Promise.all([
      companySupplierDirectory(companyId),
      companySupplierMetrics(companyId),
    ]);
    const kioskItems: KioskViewItem[] = kiosks.map((kiosk) => {
      const stock = metrics.stockBySupplier.get(kiosk.supplierId);
      return {
        id: kiosk.id,
        supplierId: kiosk.supplierId,
        name: kiosk.name,
        address: kiosk.address,
        phone: kiosk.phone,
        status: kiosk.status,
        totalProducts: stock?.totalProducts ?? 0,
        lowStock: stock?.lowStock ?? 0,
        openRequests: metrics.requestsBySupplier.get(kiosk.supplierId) ?? 0,
      };
    });
    return (
      <SuppliersView
        companyId={companyId}
        kiosks={kioskItems}
        totalLowStock={metrics.totalLowStock}
        totalOpenRequests={metrics.totalOpenRequests}
      />
    );
  }

  if (screen === 'officers') {
    const [officers, activation] = await Promise.all([
      companyOfficersDirectory(companyId),
      cachedRead(`company:invitations:${companyId}`, () =>
        managedInvitations(companyId),
      ),
    ]);
    const formattedInvites = formatInvitations(activation, new Date());
    const officerItems: OfficerViewItem[] = officers.map((officer) => ({
      id: officer.id,
      name: officer.name,
      email: officer.email,
      status: officer.status,
      pending: Boolean(officer.pending),
      approvalLimit: officer.approvalLimit?.toString() ?? null,
      farmerCount: officer.farmerCount,
    }));

    return (
      <OfficersView
        companyId={companyId}
        officers={officerItems}
        invitations={formattedInvites.filter(
          (item) => item.role === 'FIELD_OFFICER',
        )}
      />
    );
  }

  const [{ growers, officers, parcels }, cropsByFarmer, activation] =
    await Promise.all([
      companyFarmersDirectory(companyId),
      companyFarmerCrops(companyId),
      cachedRead(`company:invitations:${companyId}`, () =>
        managedInvitations(companyId),
      ),
    ]);

  const formattedInvites = formatInvitations(activation, new Date());
  const officerNameById = new Map(officers.map((item) => [item.id, item.name]));
  const officerItems: OfficerViewItem[] = officers.map((officer) => ({
    id: officer.id,
    name: officer.name,
    email: officer.email,
    status: officer.status,
    pending: Boolean(officer.pending),
    approvalLimit: officer.approvalLimit?.toString() ?? null,
    farmerCount: officer.farmerCount,
  }));

  const farmerItems: FarmerViewItem[] = growers.map((farmer) => {
    const farmerParcels = parcels
      .filter((farm) => farm.farmerId === farmer.id)
      .map((farm) => ({
        id: farm.id,
        name: farm.name,
        area: farm.area,
        address: farm.address,
      }));
    const totalArea = farmerParcels.reduce(
      (sum, item) => sum + Number(item.area),
      0,
    );
    return {
      id: farmer.id,
      name: farmer.name,
      address: farmer.address,
      status: farmer.status,
      officerId: farmer.officerId,
      officerName: farmer.officerId
        ? (officerNameById.get(farmer.officerId) ?? null)
        : null,
      crops: cropsByFarmer.get(farmer.id) ?? [],
      totalArea,
      parcels: farmerParcels,
    };
  });

  return (
    <FarmersView
      companyId={companyId}
      farmers={farmerItems}
      officers={officerItems}
      invitations={formattedInvites.filter((item) => item.role === 'FARMER')}
    />
  );
}
