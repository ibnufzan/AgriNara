import Link from 'next/link';
import { dateLabel } from '@/features/contracts/model';
import {
  ReportStatusBadge,
  TradeStatusBadge,
} from '@/features/officer/badges';
import {
  officerActivityData,
  officerContext,
} from '@/features/officer/data';

export default async function OfficerActivityPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const rawType = (await searchParams).type;
  const filter =
    rawType === 'VERIFICATION' || rawType === 'APPROVAL' ? rawType : 'ALL';

  const items = await officerActivityData(scope);
  const filtered =
    filter === 'ALL' ? items : items.filter((item) => item.type === filter);
  const root = '/officer/' + companyId + '/activity';

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat aktivitas</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Catatan kronologis verifikasi laporan dan keputusan pengadaan Anda.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap gap-1 rounded-xl border border-[#dfe7e1] bg-[#f5f8f5] p-1"
            role="tablist"
            aria-label="Filter jenis aktivitas"
          >
            {[
              ['ALL', 'Semua'],
              ['VERIFICATION', 'Verifikasi'],
              ['APPROVAL', 'Persetujuan'],
            ].map(([value, label]) => (
              <Link
                key={value}
                role="tab"
                aria-selected={filter === value}
                href={value === 'ALL' ? root : `${root}?type=${value}`}
                className={
                  'inline-flex min-h-[40px] items-center rounded-[10px] px-3.5 py-1.5 text-xs font-semibold hover:no-underline ' +
                  (filter === value
                    ? 'bg-white text-[#113e30]'
                    : 'text-[#52685e] hover:text-[#113e30]')
                }
              >
                {label}
              </Link>
            ))}
          </div>
          <small className="tabular-nums">
            {filtered.length} aktivitas tercatat
          </small>
        </div>

        {!filtered.length ? (
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada riwayat aktivitas untuk filter ini.
            </p>
            <p className="text-xs text-[#52685e]">
              Setiap keputusan verifikasi dan pengadaan akan tersimpan otomatis
              di sini.
            </p>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-[#dfe7e1]">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 py-4 first:pt-2 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.type === 'VERIFICATION' ? (
                      <ReportStatusBadge status={item.decision} />
                    ) : (
                      <TradeStatusBadge status={item.decision} />
                    )}
                    <strong className="text-[#113e30]">{item.title}</strong>
                  </div>
                  <p className="mt-1 text-xs text-[#52685e]">
                    <Link
                      className="text-link inline"
                      href={
                        '/officer/' + companyId + '/contracts/' + item.contractId
                      }
                    >
                      {item.contractNumber}
                    </Link>{' '}
                    · Oleh {item.actor}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-xs text-[#113e30]">
                    {item.notes}
                  </p>
                </div>
                <small className="whitespace-nowrap">
                  {dateLabel(item.createdAt)}
                </small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
