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

export function CompanyLazyMap(props: {
  farms: MapFarmMarker[];
  selectedId?: string | null;
  onSelect?: (farmId: string) => void;
  heightClass?: string;
  compact?: boolean;
  defaultBasemap?: 'street' | 'satellite';
}) {
  return <PartnershipMap {...props} />;
}
