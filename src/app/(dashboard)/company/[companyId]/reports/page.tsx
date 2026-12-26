import { companyReportCounts } from '@/features/company/data';
import { CompanyReportsClient } from '@/features/company/reports-client';
import { requireCompany } from '@/server/auth/route-access';

export default async function ReportsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const counts = await companyReportCounts(companyId);

  const monthFmt = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  });
  const now = new Date();
  const periods = [
    { value: 'all', label: 'Semua Periode' },
    ...Array.from({ length: 6 }, (_, idx) => {
      const date = new Date(now.getFullYear(), now.getMonth() - idx, 1);
      return {
        value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: monthFmt.format(date),
      };
    }),
  ];

  return (
    <>
      <div className="title">
        <div>
          <h1>Laporan</h1>
          <p>Lihat dan unduh laporan operasional kemitraan.</p>
        </div>
      </div>

      <CompanyReportsClient
        companyId={companyId}
        counts={counts}
        periods={periods}
      />
    </>
  );
}
