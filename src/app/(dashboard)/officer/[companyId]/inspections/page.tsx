import { dateLabel } from '@/features/contracts/model';
import {
  officerContext,
  officerContractsList,
  officerReportsList,
} from '@/features/officer/data';
import {
  OfficerInspectionsClient,
  type SerializedInspectionEvent,
} from '@/features/officer/inspections-client';

const shortMonthFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  timeZone: 'Asia/Jakarta',
});

const dayFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  timeZone: 'Asia/Jakarta',
});

const isoDateFmt = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export default async function OfficerInspectionsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [contracts, reports] = await Promise.all([
    officerContractsList(scope),
    officerReportsList(scope),
  ]);

  const root = `/officer/${companyId}`;
  const now = new Date();
  const todayIso = isoDateFmt.format(now);
  const [todayYear, todayMonth] = todayIso.split('-').map(Number);

  const activeContracts = contracts
    .filter((c) => c.status === 'ACTIVE')
    .sort((a, b) => a.harvest.localeCompare(b.harvest));

  const highRiskReports = reports.filter(
    ({ report }) => report.risk === 'HIGH' || report.risk === 'MEDIUM',
  );

  const events: SerializedInspectionEvent[] = [
    ...highRiskReports.slice(0, 6).map(({ report, farm, number }) => {
      const dateObj = new Date(report.createdAt);
      const iso = isoDateFmt.format(dateObj);
      return {
        id: `risk-${report.id}`,
        kind: 'risk' as const,
        isoDate: iso,
        dayNumber: dayFmt.format(dateObj),
        shortMonth: shortMonthFmt.format(dateObj),
        fullDateLabel: dateLabel(report.createdAt),
        title: `Tindak lanjut ${farm} (${number})`,
        subtitle: `Laporan fase ${report.stage}`,
        risk: report.risk,
        href: `${root}/verifications`,
      };
    }),
    ...activeContracts.map((c) => {
      const dateObj = new Date(`${c.harvest}T00:00:00+07:00`);
      return {
        id: `harvest-${c.id}`,
        kind: 'harvest' as const,
        isoDate: c.harvest,
        dayNumber: dayFmt.format(dateObj),
        shortMonth: shortMonthFmt.format(dateObj),
        fullDateLabel: dateLabel(c.harvest),
        title: `Inspeksi ${c.farm} - ${c.crop}`,
        subtitle: `${c.address} · Petani ${c.farmer}`,
        href: `${root}/contracts/${c.id}`,
      };
    }),
  ];

  return (
    <OfficerInspectionsClient
      events={events}
      initialYear={todayYear}
      initialMonth={todayMonth - 1}
      todayIso={todayIso}
    />
  );
}
