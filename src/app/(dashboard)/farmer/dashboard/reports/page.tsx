import { Suspense } from 'react';
import { dateLabel } from '@/features/contracts/model';
import {
  farmerAttachmentHref,
  farmerContext,
  farmerContractsList,
  farmerReportDetails,
  farmerReportsList,
} from '@/features/farmer/data';
import {
  FarmerReportsCreateBar,
  FarmerReportsPanel,
  type FarmerReportsTab,
  type SerializedFarmerReport,
} from '@/features/farmer/reports-client';
import { formatFileSize } from '@/features/officer/badges';
import type { Scope } from '@/server/repositories/contracts';

type ReportRow = Awaited<ReturnType<typeof farmerReportsList>>[number];

async function FarmerReportsPanelLoader({
  scope,
  reportRows,
  initialTab,
}: {
  scope: Scope;
  reportRows: ReportRow[];
  initialTab: FarmerReportsTab;
}) {
  const details = await farmerReportDetails(
    scope,
    reportRows.map(({ report }) => report),
  );

  const serializedReports: SerializedFarmerReport[] = reportRows.map(
    ({ report, farm, number }, index) => {
      const detail = details[index];
      const canEdit =
        report.status === 'DRAFT' || report.status === 'REVISION_REQUESTED';
      return {
        id: report.id,
        stage: report.stage,
        risk: report.risk,
        status: report.status,
        notes: report.notes,
        farm,
        number,
        createdAtLabel: dateLabel(report.createdAt),
        canEdit,
        attachments: detail.attachments.map((photo) => ({
          id: photo.id,
          href: farmerAttachmentHref(report.id, photo.id),
          sizeLabel: formatFileSize(photo.fileSize),
        })),
        reviews: detail.reviews.map((rev) => ({
          id: rev.id,
          decision: rev.decision,
          notes: rev.notes,
          createdAtLabel: dateLabel(rev.createdAt),
        })),
      };
    },
  );

  return (
    <FarmerReportsPanel reports={serializedReports} initialTab={initialTab} />
  );
}

export default async function FarmerReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; create?: string }>;
}) {
  const { scope } = await farmerContext();
  const [contracts, reportRows, params] = await Promise.all([
    farmerContractsList(scope),
    farmerReportsList(scope),
    searchParams,
  ]);

  const initialTab: FarmerReportsTab =
    params.tab === 'reviews' ? 'reviews' : 'mine';
  const initialShowCreate = params.create === '1';

  const activeContracts = contracts
    .filter((c) => c.status === 'ACTIVE')
    .map((c) => ({
      id: c.id,
      number: c.number,
      crop: c.crop,
      farm: c.farm,
    }));

  return (
    <>
      <FarmerReportsCreateBar
        activeContracts={activeContracts}
        initialShowCreate={initialShowCreate}
      />

      <Suspense
        fallback={
          <section className="panel">
            <p className="text-sm text-[#3b4a58]">
              Memuat daftar laporan budidaya...
            </p>
          </section>
        }
      >
        <FarmerReportsPanelLoader
          scope={scope}
          reportRows={reportRows}
          initialTab={initialTab}
        />
      </Suspense>
    </>
  );
}
