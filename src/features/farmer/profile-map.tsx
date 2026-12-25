'use client';

import dynamic from 'next/dynamic';
import type { MapFarmMarker } from '@/components/maps/partnership-map';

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

export function FarmerLazyMap({
  farms,
  heightClass = 'h-[240px]',
}: {
  farms: MapFarmMarker[];
  heightClass?: string;
}) {
  return <PartnershipMap farms={farms} heightClass={heightClass} />;
}
