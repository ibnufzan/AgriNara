import Link from 'next/link';
import { History } from 'lucide-react';
import {
  officerActivityData,
  officerContext,
} from '@/features/officer/data';

const timeFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

export default async function OfficerActivityPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ type?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const items = await officerActivityData(scope);

  const rawType = ((await searchParams).type ?? 'ALL').toUpperCase();
  const filter =
    rawType === 'VERIFICATION' || rawType === 'APPROVAL' ? rawType : 'ALL';
  const filtered =
    filter === 'ALL' ? items : items.filter((item) => item.type === filter);

  const root = `/officer/${companyId}/activity`;

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Catatan seluruh aktivitas dan tindakan Anda di sistem.
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            ['ALL', 'Semua Aktivitas', items.length],
            [
              'VERIFICATION',
              'Verifikasi Laporan',
              items.filter((i) => i.type === 'VERIFICATION').length,
            ],
            [
              'APPROVAL',
              'Persetujuan Pengadaan',
              items.filter((i) => i.type === 'APPROVAL').length,
            ],
          ] as const
        ).map(([key, label, count]) => {
          const isCurrent = filter === key;
          const href = key === 'ALL' ? root : `${root}?type=${key}`;
          return (
            <Link
              key={key}
              href={href}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold hover:no-underline ' +
                (isCurrent
                  ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                  : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
              }
            >
              <span>{label}</span>
              <span className="tabular-nums">({count})</span>
            </Link>
          );
        })}
      </div>

      <section className="panel">
        {!filtered.length ? (
          <div className="empty">
            <History size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada riwayat aktivitas tercatat.
            </p>
            <small className="text-[#3b4a58]">
              Seluruh keputusan verifikasi laporan dan persetujuan pengadaan
              akan tampil berurutan di sini.
            </small>
          </div>
        ) : (
          <ol className="relative ml-3 space-y-3 border-l-2 border-[#d6ecdc] pl-6">
            {filtered.map((item) => (
              <li
                key={item.id}
                className="relative rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-4 py-3"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-4 h-3 w-3 rounded-full border-2 border-[#28a141] bg-white"
                />
                <small className="block font-semibold text-[#08752a]">
                  {timeFmt.format(item.createdAt)} WIB
                </small>
                <strong className="mt-0.5 block text-sm text-[#101719]">
                  {item.title}
                </strong>
                <small className="mt-0.5 block text-xs text-[#3b4a58]">
                  {item.contractNumber} · Oleh {item.actor}
                  {item.notes ? ` · ${item.notes}` : ''}
                </small>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
