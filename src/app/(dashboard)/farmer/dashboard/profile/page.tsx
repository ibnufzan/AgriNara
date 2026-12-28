import { Suspense } from 'react';
import type { MapFarmMarker } from '@/components/maps/partnership-map';
import {
  farmerContext,
  farmerContractsList,
  farmerFarmCoords,
  farmerUnreadCount,
} from '@/features/farmer/data';
import { FarmerProfileClient, type FarmerSettingsSection } from '@/features/farmer/profile-client';
import { FarmerLazyMap } from '@/features/farmer/profile-map';
import { profileAvatarHref } from '@/server/services/profile-avatar';

type FarmSummary = {
  id: string;
  name: string;
  area: string;
  address: string;
  company: string;
  officer: string | null;
};

async function FarmerFarmsMapSlot({
  userId,
  farms,
}: {
  userId: string;
  farms: FarmSummary[];
}) {
  const farmCoords = await farmerFarmCoords(
    userId,
    farms.map((farm) => farm.id),
  );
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

  if (!farmMarkers.length) return null;

  return (
    <div className="mb-3">
      <FarmerLazyMap farms={farmMarkers} heightClass="h-[240px]" />
    </div>
  );
}

export default async function FarmerProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const { account, farmerProfile, scope } = await farmerContext();
  const [contracts, unreadCount, params] = await Promise.all([
    farmerContractsList(scope),
    farmerUnreadCount(scope),
    searchParams,
  ]);

  const rawSection = params.section;
  const initialSection: FarmerSettingsSection =
    rawSection === 'security' || rawSection === 'notifications'
      ? rawSection
      : 'profile';

  const farms: FarmSummary[] = Array.from(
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

  const initials = account.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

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

      <FarmerProfileClient
        initialSection={initialSection}
        initials={initials}
        account={{
          fullName: account.fullName,
          email: account.email,
          phone: account.phone,
          avatarUrl: profileAvatarHref(account.avatarUrl),
        }}
        farmerCode={farmerProfile?.farmerCode ?? null}
        address={farmerProfile?.address ?? null}
        hasFarmerProfile={Boolean(farmerProfile)}
        unreadCount={unreadCount}
        farms={farms}
        farmsMapSlot={
          farms.length > 0 ? (
            <Suspense
              fallback={
                <div className="mb-3 h-[240px] animate-pulse rounded-xl border border-[#dce5f0] bg-[#f4f8fb]" />
              }
            >
              <FarmerFarmsMapSlot userId={account.id} farms={farms} />
            </Suspense>
          ) : null
        }
      />
    </>
  );
}
