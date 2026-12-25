import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ChevronRight,
  Coins,
  LockKeyhole,
  Receipt,
  Wallet,
} from 'lucide-react';
import { z } from 'zod';
import {
  companyEscrowBase,
  companyEscrowEvents,
} from '@/features/company/data';
import { dateLabel, money } from '@/features/contracts/model';
import { requireCompany } from '@/server/auth/route-access';

const txKindLabels: Record<string, string> = {
  ALLOCATE: 'Alokasi Modal',
  ALLOCATION: 'Alokasi Modal',
  TOP_UP: 'Top Up Modal',
  RESERVE: 'Reservasi Pengadaan',
  DISBURSE: 'Pencairan Pengadaan',
  RELEASE: 'Pelepasan Reservasi',
  RETURN: 'Pengembalian Saldo',
};

function compactRupiah(value: bigint) {
  const num = Number(value);
  if (num >= 1_000_000_000) {
    return `Rp ${(num / 1_000_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    })} M`;
  }
  if (num >= 1_000_000) {
    return `Rp ${(num / 1_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    })} jt`;
  }
  if (num >= 1_000) {
    return `Rp ${(num / 1_000).toLocaleString('id-ID', {
      maximumFractionDigits: 0,
    })} rb`;
  }
  return `Rp ${num}`;
}

type EscrowAccountRow = Awaited<
  ReturnType<typeof companyEscrowBase>
>['accountRows'][number];

async function EscrowAccountEventsSection({
  selected,
  root,
}: {
  selected: EscrowAccountRow;
  root: string;
}) {
  const selectedEvents = await companyEscrowEvents(selected.account.id);

  return (
    <section className="panel" id="mutasi-kontrak">
      <div className="pair">
        <div>
          <h2>Mutasi {selected.contract}</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">
            {selected.farmer} · {selected.crop}
          </p>
        </div>
        <Link
          className="secondary"
          href={root + '/contracts/' + selected.contractId}
        >
          Lihat Kontrak
        </Link>
      </div>

      <dl className="fields">
        {(
          [
            ['Tersedia', selected.account.available],
            ['Dicadangkan', selected.account.reserved],
            ['Tersalurkan', selected.account.disbursed],
            ['Dikembalikan', selected.account.returned],
          ] as const
        ).map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-[#dce5f0] bg-[#fafcfb] p-3"
          >
            <dt className="text-xs">{label}</dt>
            <dd className="text-base font-bold tabular-nums">{money(value)}</dd>
          </div>
        ))}
      </dl>

      {!selectedEvents.length ? (
        <p className="hint">Belum ada mutasi pada rekening kontrak ini.</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Jenis Transaksi</th>
                <th>Referensi</th>
                <th>Nominal</th>
              </tr>
            </thead>
            <tbody>
              {selectedEvents.map((event) => (
                <tr key={event.id}>
                  <td>{dateLabel(event.createdAt)}</td>
                  <td className="font-semibold text-[#101719]">
                    {txKindLabels[event.kind] ?? event.kind}
                  </td>
                  <td className="company-wrap-cell text-xs text-[#3b4a58]">
                    {event.reference}
                  </td>
                  <td className="font-bold tabular-nums">
                    {money(event.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default async function Escrow({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ account?: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const [{ accountRows, recentTransactions }, sp] = await Promise.all([
    companyEscrowBase(companyId),
    searchParams,
  ]);
  const selectedId = z.uuid().safeParse(sp.account).data;
  const selected = selectedId
    ? accountRows.find(({ account }) => account.id === selectedId)
    : undefined;

  const root = '/company/' + companyId;
  const totals = accountRows.reduce(
    (sum, { account }) => ({
      total: sum.total + account.total,
      available: sum.available + account.available,
      reserved: sum.reserved + account.reserved,
      disbursed: sum.disbursed + account.disbursed,
      returned: sum.returned + account.returned,
    }),
    { total: 0n, available: 0n, reserved: 0n, disbursed: 0n, returned: 0n },
  );

  const totalNum = Number(totals.total);
  const disbursedPct = totalNum
    ? Math.round((Number(totals.disbursed) / totalNum) * 100)
    : 0;
  const reservedPct = totalNum
    ? Math.round((Number(totals.reserved) / totalNum) * 100)
    : 0;
  const availablePct = totalNum
    ? Math.max(0, 100 - disbursedPct - reservedPct)
    : 0;

  const stop1 = disbursedPct;
  const stop2 = Math.min(100, disbursedPct + reservedPct);
  const donutGradient = totalNum
    ? `conic-gradient(#2589d8 0% ${stop1}%, #f3b329 ${stop1}% ${stop2}%, #229648 ${stop2}% 100%)`
    : undefined;

  const kpis = [
    { label: 'Total Modal', icon: Coins, value: totals.total, tone: 'green' },
    { label: 'Tersedia', icon: Wallet, value: totals.available, tone: 'green' },
    {
      label: 'Dicadangkan',
      icon: LockKeyhole,
      value: totals.reserved,
      tone: 'amber',
    },
    {
      label: 'Tersalurkan',
      icon: Receipt,
      value: totals.disbursed,
      tone: 'blue',
    },
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Modal Kemitraan</h1>
          <p>Kelola alokasi modal (escrow) untuk kebutuhan budidaya.</p>
        </div>
      </div>

      {/* 2x2 KPI Grid matching Screen #6 */}
      <section
        className="company-metrics-2"
        aria-label="Ringkasan modal kemitraan"
      >
        {kpis.map(({ label, icon: Icon, value, tone }) => (
          <div key={label} className={`company-metric tone-${tone}`}>
            <span className="company-metric-icon">
              <Icon size={24} aria-hidden="true" />
            </span>
            <span className="company-metric-copy">
              <span>{label}</span>
              <strong>{money(value)}</strong>
            </span>
          </div>
        ))}
      </section>

      {/* 2-Column Analytical + Recent Transactions matching Screen #6 */}
      <div className="company-widgets-2">
        <section className="company-card">
          <div className="company-card-heading">
            <div className="company-card-heading-left">
              <Coins size={21} aria-hidden="true" />
              <div>
                <h2>Porsi Penggunaan Modal</h2>
                <p>Proporsi tersalurkan, dicadangkan, dan tersedia</p>
              </div>
            </div>
          </div>

          <div className="company-stage">
            <div
              className="company-donut"
              style={donutGradient ? { background: donutGradient } : undefined}
            >
              <div>
                <b className="!text-base">{compactRupiah(totals.total)}</b>
                <span>Total Modal</span>
              </div>
            </div>

            <ul className="company-stage-legend">
              <li>
                <i style={{ background: '#2589d8' }} aria-hidden="true" />
                <span>Tersalurkan</span>
                <strong>{disbursedPct}%</strong>
              </li>
              <li>
                <i style={{ background: '#f3b329' }} aria-hidden="true" />
                <span>Dicadangkan</span>
                <strong>{reservedPct}%</strong>
              </li>
              <li>
                <i style={{ background: '#229648' }} aria-hidden="true" />
                <span>Tersedia</span>
                <strong>{availablePct}%</strong>
              </li>
            </ul>
          </div>
        </section>

        <section className="company-card flex flex-col justify-between">
          <div>
            <div className="company-card-heading">
              <div className="company-card-heading-left">
                <Receipt size={21} aria-hidden="true" />
                <div>
                  <h2>Riwayat Transaksi Terbaru</h2>
                  <p>Mutasi escrow lintas kontrak kemitraan</p>
                </div>
              </div>
            </div>

            {!recentTransactions.length ? (
              <p className="company-card-empty">
                Belum ada mutasi transaksi escrow tercatat.
              </p>
            ) : (
              <ul className="divide-y divide-[#edf3ef]">
                {recentTransactions.slice(0, 5).map((tx) => (
                  <li key={tx.id}>
                    <Link
                      href={`${root}/escrow?account=${tx.accountId}#mutasi-kontrak`}
                      className="flex min-h-[48px] items-center justify-between gap-3 py-2 text-sm hover:no-underline"
                    >
                      <div className="min-w-0">
                        <strong className="block truncate font-semibold text-[#101719]">
                          {txKindLabels[tx.kind] ?? tx.kind}
                        </strong>
                        <small className="text-xs text-[#3b4a58]">
                          {tx.contractNumber} · {dateLabel(tx.createdAt)}
                        </small>
                      </div>
                      <strong className="shrink-0 font-bold text-[#101719] tabular-nums">
                        {money(tx.amount)}
                      </strong>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-2 flex justify-end border-t border-[#edf3ef] pt-2">
            <a href="#rekening-kontrak" className="company-more !mt-0">
              Lihat Semua
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>

      {/* Per-contract escrow accounts */}
      <section className="panel" id="rekening-kontrak">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2>Rekening Escrow per Kontrak</h2>
            <p className="mt-0.5 text-xs text-[#3b4a58]">
              Pilih kontrak untuk melihat rincian saldo dan riwayat mutasi
              lengkap.
            </p>
          </div>
        </div>

        {!accountRows.length ? (
          <p className="hint">
            Rekening escrow dibuat otomatis saat kontrak kemitraan diaktifkan.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {accountRows.map(({ account, contract, crop, farmer }) => {
              const isSelected = selected?.account.id === account.id;
              return (
                <Link
                  key={account.id}
                  href={`${root}/escrow?account=${account.id}#mutasi-kontrak`}
                  className={
                    'flex min-h-[68px] flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-colors hover:no-underline ' +
                    (isSelected
                      ? 'border-[#118c27] bg-[#f2fbf4]'
                      : 'border-[#dce5f0] bg-white hover:border-[#bfe4c8]')
                  }
                >
                  <div className="min-w-0">
                    <strong className="block text-sm font-bold text-[#101719]">
                      {contract} · {crop}
                    </strong>
                    <small className="text-xs text-[#3b4a58]">
                      Petani: {farmer} · Total {money(account.total)}
                    </small>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <strong className="block text-sm font-bold text-[#08752a] tabular-nums">
                        {money(account.available)}
                      </strong>
                      <small className="text-[11px] text-[#3b4a58]">
                        Tersedia
                      </small>
                    </div>
                    <span
                      className={
                        'company-status ' +
                        (account.closedAt
                          ? 'company-status-neutral'
                          : 'company-status-green')
                      }
                    >
                      {account.closedAt ? 'Ditutup' : 'Aktif'}
                    </span>
                    <ChevronRight
                      size={17}
                      aria-hidden="true"
                      className="text-[#3b4a58]"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {selected && (
        <Suspense
          fallback={
            <section className="panel" id="mutasi-kontrak">
              <p className="hint">Memuat mutasi rekening...</p>
            </section>
          }
        >
          <EscrowAccountEventsSection selected={selected} root={root} />
        </Suspense>
      )}
    </>
  );
}
