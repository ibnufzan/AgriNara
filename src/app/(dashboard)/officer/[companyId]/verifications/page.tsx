import { Suspense } from 'react';
import { dateLabel } from '@/features/contracts/model';
import { formatFileSize } from '@/features/officer/badges';
import {
  attachmentViewHref,
  officerContext,
  officerContractsList,
  officerReportDetails,
  officerReportsList,
} from '@/features/officer/data';
import {
  OfficerVerificationsClient,
  type OfficerVerifyFilter,
  type SerializedOfficerReport,
} from '@/features/officer/verifications-client';
import type { Scope } from '@/server/repositories/contracts';

type ReportRow = Awaited<ReturnType<typeof officerReportsList>>[number];
type ContractRow = Awaited<ReturnType<typeof officerContractsList>>[number];

async function OfficerVerificationsLoader({
  companyId,
  scope,
  reports,
  contracts,
  initialFilter,
  initialQuery,
}: {
  companyId: string;
  scope: Scope;
  reports: ReportRow[];
  contracts: ContractRow[];
  initialFilter: OfficerVerifyFilter;
  initialQuery: string;
}) {
  const details = await officerReportDetails(
    scope,
    reports.map(({ report }) => report),
  );
  const contractById = new Map(contracts.map((c) => [c.id, c]));

  const serialized: SerializedOfficerReport[] = reports.map(
    ({ report, number, farm }, idx) => {
      const detail = details[idx];
      const contract = contractById.get(report.contractId);
      const farmer = contract?.farmer ?? 'Petani Binaan';
      const initials =
        farmer
          .split(/\s+/)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase() ?? '')
          .join('') || 'PT';
      return {
        id: report.id,
        number,
        stage: report.stage,
        status: report.status,
        risk: report.risk,
        farm,
        farmer,
        farmerInitials: initials,
        crop: contract?.crop ?? '-',
        notes: report.notes,
        createdAtLabel: dateLabel(report.createdAt),
        attachments: detail.attachments.map((photo) => ({
          id: photo.id,
          href: attachmentViewHref(report.id, photo.id, companyId),
          sizeLabel: formatFileSize(photo.fileSize),
        })),
      };
    },
  );

  return (
    <OfficerVerificationsClient
      companyId={companyId}
      reports={serialized}
      initialFilter={initialFilter}
      initialQuery={initialQuery}
    />
  );
}

export default async function OfficerVerificationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [reports, contracts, sp] = await Promise.all([
    officerReportsList(scope),
    officerContractsList(scope),
    searchParams,
  ]);

  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const initialFilter: OfficerVerifyFilter =
    rawStatus === 'VERIFIED' || rawStatus === 'REVISION'
      ? rawStatus
      : 'PENDING';

  return (
    <Suspense
      fallback={
        <section className="panel p-4!">
          <p className="text-sm text-[#3b4a58]">
            Memuat daftar verifikasi laporan...
          </p>
        </section>
      }
    >
      <OfficerVerificationsLoader
        companyId={companyId}
        scope={scope}
        reports={reports}
        contracts={contracts}
        initialFilter={initialFilter}
        initialQuery={sp.q ?? ''}
      />
    </Suspense>
  );
}
