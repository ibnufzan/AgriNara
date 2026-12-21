import {
  companyPartnerMetrics,
  companySupplierDirectory,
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
import { managedInvitations } from '@/server/services/activation';
import { cachedRead } from '@/server/read-cache';
import { unreadNotifications } from '@/server/services/notifications';
import { partnerData } from '@/server/services/partners';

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

  const [
    { company, growers, officers, parcels },
    activation,
    metrics,
    kiosks,
    account,
    unreadCount,
  ] = await Promise.all([
    cachedRead(`company:partners:${companyId}`, () => partnerData(companyId)),
    cachedRead(`company:invitations:${companyId}`, () =>
      managedInvitations(companyId),
    ),
    companyPartnerMetrics(companyId),
    companySupplierDirectory(companyId),
    profile(),
    cachedRead(`company:unread:${companyId}:${userId}`, () =>
      unreadNotifications(userId, companyId),
    ),
  ]);

  const now = new Date();
  const officerNameById = new Map(officers.map((item) => [item.id, item.name]));

  const formattedInvites: InvitationViewItem[] = activation.map((item) => ({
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

  const officerItems: OfficerViewItem[] = officers.map((officer) => ({
    id: officer.id,
    name: officer.name,
    email: officer.email,
    status: officer.status,
    pending: Boolean(officer.pending),
    approvalLimit: officer.approvalLimit?.toString() ?? null,
    farmerCount: growers.filter((farmer) => farmer.officerId === officer.id)
      .length,
  }));

  if (screen === 'officers') {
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

  if (screen === 'suppliers') {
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

  if (screen === 'settings') {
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
        }}
        unreadCount={unreadCount}
        aiConfigured={Boolean(
          process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_MODEL?.trim(),
        )}
      />
    );
  }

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
      crops: metrics.cropsByFarmer.get(farmer.id) ?? [],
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
