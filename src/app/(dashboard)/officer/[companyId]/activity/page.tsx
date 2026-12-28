import { Suspense } from 'react';
import {
  OfficerActivityClient,
  type OfficerActivityFilter,
  type SerializedOfficerActivityItem,
} from '@/features/officer/activity-client';
import {
  officerActivityData,
  officerContext,
} from '@/features/officer/data';
import type { Scope } from '@/server/repositories/contracts';

const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

const monthKeyFmt = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  timeZone: 'Asia/Jakarta',
});

const monthLabelFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

async function OfficerActivityLoader({
  scope,
  initialFilter,
}: {
  scope: Scope;
  initialFilter: OfficerActivityFilter;
}) {
  const items = await officerActivityData(scope);
  const serialized: SerializedOfficerActivityItem[] = items.map((item) => ({
    id: item.id,
    type: item.type,
    title: item.title,
    contractNumber: item.contractNumber,
    actor: item.actor,
    notes: item.notes,
    createdAtText: `${timeFmt.format(item.createdAt)} WIB`,
    monthKey: monthKeyFmt.format(item.createdAt).slice(0, 7),
    monthLabel: monthLabelFmt.format(item.createdAt),
  }));

  return (
    <OfficerActivityClient items={serialized} initialFilter={initialFilter} />
  );
}

export default async function OfficerActivityPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { companyId } = await params;
  const [{ scope }, sp] = await Promise.all([
    officerContext(companyId),
    searchParams,
  ]);

  const rawType = (sp.type ?? 'ALL').toUpperCase();
  const initialFilter: OfficerActivityFilter =
    rawType === 'VERIFICATION' || rawType === 'APPROVAL' ? rawType : 'ALL';

  return (
    <Suspense
      fallback={
        <section className="panel">
          <p className="text-sm text-[#3b4a58]">
            Memuat riwayat aktivitas...
          </p>
        </section>
      }
    >
      <OfficerActivityLoader scope={scope} initialFilter={initialFilter} />
    </Suspense>
  );
}
