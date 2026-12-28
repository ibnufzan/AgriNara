import { companyReportsOverview } from '@/features/company/data';
import { CompanyReportsClient } from '@/features/company/reports-client';
import { requireCompany } from '@/server/auth/route-access';

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const overview = await companyReportsOverview(companyId);

  const shortMonthFmt = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  const longMonthFmt = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });

  const now = new Date();
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const twoMonthLabel = `${shortMonthFmt.format(prevMonth)} – ${shortMonthFmt.format(now)}`;

  const periods = [
    { value: 'all', label: 'Semua Periode' },
    { value: 'last2', label: twoMonthLabel },
    ...Array.from({ length: 6 }, (_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - idx, 1);
      return {
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: longMonthFmt.format(date),
      };
    }),
  ];

  return (
    <div className="rpt-page">
      <CompanyReportsClient
        companyId={companyId}
        data={overview}
        periods={periods}
        defaultPeriodLabel={twoMonthLabel}
      />
    </div>
  );
}
