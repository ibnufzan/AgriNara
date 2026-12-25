import { Suspense } from 'react';
import { dateLabel } from '@/features/contracts/model';
import { formatFileSize } from '@/features/officer/badges';
import {
  attachmentViewHref,
  officerContext,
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

async function OfficerVerificationsLoader({
  companyId,
  scope,
  reports,
  initialFilter,
  initialQuery,
}: {
  companyId: string;
  scope: Scope;
  reports: ReportRow[];
  initialFilter: OfficerVerifyFilter;
  initialQuery: string;
}) {
  const details = await officerReportDetails(
    scope,
    reports.map(({ report }) => report),
  );

  const serialized: SerializedOfficerReport[] = reports.map(
    ({ report, number, farm }, idx) => {
      const detail = details[idx];
      return {
        id: report.id,
        number,
        stage: report.stage,
        status: report.status,
        risk: report.risk,
        farm,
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
  const [reports, sp] = await Promise.all([
    officerReportsList(scope),
    searchParams,
  ]);

  const rawStatus = (sp.status ?? 'PENDING').toUpperCase();
  const initialFilter: OfficerVerifyFilter =
    rawStatus === 'VERIFIED' || rawStatus === 'REVISION'
      ? rawStatus
      : 'PENDING';

  return (
    <>
      <div className="title">
        <div>
          <h1>Verifikasi Laporan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Periksa dan verifikasi laporan budidaya dari petani binaan.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <section className="panel !p-4">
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
          initialFilter={initialFilter}
          initialQuery={sp.q ?? ''}
        />
      </Suspense>
    </>
  );
}
