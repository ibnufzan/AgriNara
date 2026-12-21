import Link from 'next/link';
import { Check, History } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { supplierContext, supplierDashboardData } from '@/features/supplier/data';

type HistoryFilter = 'ALL' | 'TRANSACTION' | 'ORDER' | 'VOUCHER';

export default async function SupplierHistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { scope } = await supplierContext();
  const { orders } = await supplierDashboardData(scope);

  const rawType = ((await searchParams).type ?? 'ALL').toUpperCase();
  const filter: HistoryFilter =
    rawType === 'TRANSACTION' || rawType === 'ORDER' || rawType === 'VOUCHER'
      ? rawType
      : 'ALL';

  type Entry = {
    id: string;
    type: Exclude<HistoryFilter, 'ALL'>;
    date: Date;
    activity: string;
    detail: string;
    amount: string;
    tone: 'green' | 'blue';
  };

  const entries: Entry[] = [];
  for (const row of orders) {
    if (row.order.status === 'RECEIVED') {
      entries.push({
        id: 'tx-' + row.order.id,
        type: 'TRANSACTION',
        date: row.order.updatedAt,
        activity: 'Pembayaran Selesai',
        detail: `${row.number} · ${row.meta.companyName}`,
        amount: money(row.request.total),
        tone: 'green',
      });
    }
    if (
      row.order.status === 'HANDED_OVER' ||
      row.order.status === 'RECEIVED'
    ) {
      entries.push({
        id: 'vc-' + row.order.id,
        type: 'VOUCHER',
        date: row.order.updatedAt,
        activity: 'Validasi Voucher',
        detail: `${row.number} · ${row.meta.farmerName}`,
        amount: '-',
        tone: 'green',
      });
    }
    entries.push({
      id: 'ord-' + row.order.id,
      type: 'ORDER',
      date: row.order.createdAt,
      activity: 'Pesanan Masuk',
      detail: `${row.number} · ${row.meta.farmerName}`,
      amount: money(row.request.total),
      tone: 'blue',
    });
  }

  entries.sort((a, b) => b.date.getTime() - a.date.getTime());

  const filtered =
    filter === 'ALL' ? entries : entries.filter((e) => e.type === filter);
  const root = '/supplier/dashboard/history';

  return (
    <>
      <div className="title">
        <div>
          <h1>Riwayat</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Lihat detail transaksi, pesanan, dan validasi voucher.
          </p>
        </div>
      </div>

      {/* Filter pills outside table card matching Preview v1 */}
      <nav
        aria-label="Filter riwayat kios"
        className="mb-4 flex flex-wrap gap-2 overflow-visible whitespace-normal max-[760px]:!flex max-[760px]:!flex-wrap"
      >
        {(
          [
            ['ALL', 'Semua', entries.length],
            [
              'TRANSACTION',
              'Transaksi',
              entries.filter((e) => e.type === 'TRANSACTION').length,
            ],
            [
              'ORDER',
              'Pesanan',
              entries.filter((e) => e.type === 'ORDER').length,
            ],
            [
              'VOUCHER',
              'Voucher',
              entries.filter((e) => e.type === 'VOUCHER').length,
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
      </nav>

      <section className="panel !p-4">
        {!filtered.length ? (
          <div className="empty">
            <History size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada riwayat aktivitas kios.
            </p>
            <small className="text-[#3b4a58]">
              Seluruh pesanan masuk, validasi voucher, dan settlement virtual
              akan tercatat otomatis di tabel ini.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Aktivitas</th>
                  <th>Detail</th>
                  <th className="text-right">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="text-[#3b4a58] tabular-nums">
                      {dateLabel(item.date)}
                    </td>
                    <td>
                      <span className="inline-flex items-center gap-2.5">
                        <span
                          className={
                            'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ' +
                            (item.tone === 'green'
                              ? 'bg-[#def8e2] text-[#0a9b26]'
                              : 'bg-[#dfedfc] text-[#007bcf]')
                          }
                        >
                          <Check size={14} aria-hidden="true" />
                        </span>
                        <strong className="text-sm text-[#101719]">
                          {item.activity}
                        </strong>
                      </span>
                    </td>
                    <td className="text-[#3b4a58]">{item.detail}</td>
                    <td className="text-right font-bold text-[#101719] tabular-nums">
                      {item.amount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
