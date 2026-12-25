import { dateLabel } from '@/features/contracts/model';
import {
  farmerAttachmentHref,
  farmerContext,
  farmerContractsList,
  farmerReportsList,
} from '@/features/farmer/data';
import {
  FarmerReportsClient,
  type FarmerReportsTab,
  type SerializedFarmerReport,
} from '@/features/farmer/reports-client';
import { formatFileSize } from '@/features/officer/badges';
import { reportDetailsBatch } from '@/server/services/monitoring';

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

  const details = await reportDetailsBatch(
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
    <FarmerReportsClient
      activeContracts={activeContracts}
      reports={serializedReports}
      initialTab={initialTab}
      initialShowCreate={initialShowCreate}
    />
  );
}
