import Link from 'next/link';
import {
  AlertTriangle,
  ClipboardList,
  Clock,
  Package,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  LOW_STOCK_THRESHOLD,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

const dayFmt = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  timeZone: 'Asia/Jakarta',
});

export default async function SupplierHomePage() {
  const { scope } = await supplierContext();
  const { orders, catalog, totals } = await supplierDashboardData(scope);

  const root = '/supplier/dashboard';
  const activeOrders = orders.filter((row) =>
    ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status),
  );
  const readyCount = orders.filter((row) => row.order.status === 'READY').length;
  const processingCount = orders.filter((row) =>
    ['CONFIRMED', 'PREPARING'].includes(row.order.status),
  ).length;
  const waitingCount = orders.filter(
    (row) => row.order.status === 'CREATED',
  ).length;
  const lowStockCount = catalog.filter(
    (item) => parseStockNumber(item.available) <= LOW_STOCK_THRESHOLD,
  ).length;

  // Build real 7-day order trend strictly from database orders
  const now = new Date();
  const buckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      label: dayFmt.format(d),
      done: 0,
      proc: 0,
    };
  });
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));
  for (const row of orders) {
    const key = new Date(row.order.createdAt).toISOString().slice(0, 10);
    const b = bucketMap.get(key);
    if (!b) continue;
    if (row.order.status === 'RECEIVED' || row.order.status === 'HANDED_OVER') {
      b.done += 1;
    } else if (
      ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status)
    ) {
      b.proc += 1;
    }
  }
  const hasTrendData = buckets.some((b) => b.done + b.proc > 0);
  const maxBar = Math.max(4, ...buckets.map((b) => b.done + b.proc));

  // Donut calculations strictly from real active orders
  const totalStatus = readyCount + processingCount + waitingCount;
  const circumference = 2 * Math.PI * 56;
  const readyDash =
    totalStatus > 0 ? (readyCount / totalStatus) * circumference : 0;
  const procDash =
    totalStatus > 0 ? (processingCount / totalStatus) * circumference : 0;
  const waitDash =
    totalStatus > 0 ? (waitingCount / totalStatus) * circumference : 0;

  const kpiCards = [
    {
      label: 'Total Produk',
      value: String(catalog.length),
      tone: 'tone-green',
      icon: Package,
      href: root + '/catalog',
    },
    {
      label: 'Pesanan Aktif',
      value: String(activeOrders.length),
      tone: 'tone-blue',
      icon: ClipboardList,
      href: root + '/orders',
    },
    {
      label: 'Voucher Menunggu',
      value: String(readyCount),
      tone: 'tone-amber',
      icon: TicketCheck,
      href: root + '/vouchers',
    },
    {
      label: 'Stok Menipis',
      value: String(lowStockCount),
      tone: 'tone-red',
      icon: AlertTriangle,
      href: root + '/inventory',
    },
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Ringkasan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pantau persediaan, pesanan, dan transaksi kemitraan Anda.
          </p>
        </div>
      </div>

      {/* Row 1: 4 tonal KPI cards matching Preview v1 */}
      <section
        className="supplier-metrics"
        aria-label="Ringkasan operasional kios"
      >
        {kpiCards.map(({ label, value, tone, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className={`supplier-metric ${tone} hover:no-underline`}
          >
            <span className="supplier-metric-icon" aria-hidden="true">
              <Icon size={23} strokeWidth={1.9} />
            </span>
            <span className="supplier-metric-copy">
              <span>{label}</span>
              <strong className="tabular-nums">{value}</strong>
            </span>
            <span className="supplier-metric-foliage" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
          </Link>
        ))}
      </section>

      {/* Row 2: 2 Balance highlight cards */}
      <section
        className="mb-4 grid gap-3.5 md:grid-cols-2"
        aria-label="Ringkasan saldo settlement virtual"
      >
        <Link
          href={root + '/settlements'}
          className="flex items-center gap-4 rounded-2xl border border-[#c8ebd0] bg-gradient-to-br from-[#e7faec] to-[#f4fdf6] p-5 hover:no-underline"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#def8e2] text-[#0a9b26]">
            <Wallet size={24} aria-hidden="true" />
          </span>
          <div>
            <small className="block text-xs font-semibold text-[#3b4a58]">
              Saldo Virtual Terselesaikan
            </small>
            <strong className="mt-0.5 block text-2xl font-bold tracking-tight text-[#08752a] tabular-nums">
              {money(totals.settledTotal)}
            </strong>
          </div>
        </Link>

        <Link
          href={root + '/settlements'}
          className="flex items-center gap-4 rounded-2xl border border-[#f6dfaf] bg-gradient-to-br from-[#fff7e6] to-[#fffcf4] p-5 hover:no-underline"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#fff1d4] text-[#cf8100]">
            <Clock size={24} aria-hidden="true" />
          </span>
          <div>
            <small className="block text-xs font-semibold text-[#3b4a58]">
              Menunggu Penyelesaian
            </small>
            <strong className="mt-0.5 block text-2xl font-bold tracking-tight text-[#b45309] tabular-nums">
              {money(totals.awaitingReceiptTotal + totals.activePipelineTotal)}
            </strong>
          </div>
        </Link>
      </section>

      {/* Row 3: Tren Pesanan (7 Hari) + Status Pesanan */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2>Tren Pesanan (7 Hari)</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">
            Perbandingan pesanan selesai dan sedang diproses.
          </p>

          {!hasTrendData ? (
            <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada transaksi pesanan dalam 7 hari terakhir. Grafik tren
              akan muncul otomatis setelah pesanan masuk tercatat.
            </div>
          ) : (
            <div className="mt-4">
              <svg
                viewBox="0 0 420 185"
                width="100%"
                role="img"
                aria-label="Grafik batang tren pesanan 7 hari terakhir"
              >
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const val = Math.round(maxBar * frac);
                  const y = 152 - frac * 130;
                  return (
                    <g key={frac}>
                      <line
                        x1="34"
                        y1={y}
                        x2="408"
                        y2={y}
                        stroke="#e6eef5"
                        strokeWidth="1"
                      />
                      <text
                        x="26"
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10.5"
                        fill="#64748b"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}
                {buckets.map((b, i) => {
                  const x = 50 + i * 52;
                  const hDone = (b.done / maxBar) * 130;
                  const hProc = (b.proc / maxBar) * 130;
                  const yDone = 152 - hDone;
                  const yProc = yDone - hProc;
                  return (
                    <g key={b.key}>
                      {hProc > 0 && (
                        <rect
                          x={x}
                          y={yProc}
                          width="26"
                          height={hProc}
                          rx="4"
                          fill="#a7f3d0"
                        >
                          <title>
                            {b.label}: {b.proc} diproses
                          </title>
                        </rect>
                      )}
                      {hDone > 0 && (
                        <rect
                          x={x}
                          y={yDone}
                          width="26"
                          height={hDone}
                          rx="4"
                          fill="#16a34a"
                        >
                          <title>
                            {b.label}: {b.done} selesai
                          </title>
                        </rect>
                      )}
                      <text
                        x={x + 13}
                        y="172"
                        textAnchor="middle"
                        fontSize="11"
                        fill="#3b4a58"
                        fontWeight="600"
                      >
                        {b.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </section>

        <section className="panel">
          <h2>Status Pesanan</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">
            Distribusi antrean pesanan kemitraan aktif.
          </p>

          {totalStatus === 0 ? (
            <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada antrean pesanan aktif. Distribusi status pesanan akan
              tampil di sini setelah pesanan baru masuk.
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap items-center justify-around gap-5">
              <svg
                width="168"
                height="168"
                viewBox="0 0 160 160"
                role="img"
                aria-label="Diagram donat status pesanan"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="56"
                  fill="none"
                  stroke="#eef2f7"
                  strokeWidth="20"
                />
                {readyDash > 0 && (
                  <circle
                    cx="80"
                    cy="80"
                    r="56"
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="20"
                    strokeDasharray={`${readyDash} ${circumference}`}
                    strokeDashoffset="0"
                    transform="rotate(-90 80 80)"
                  />
                )}
                {procDash > 0 && (
                  <circle
                    cx="80"
                    cy="80"
                    r="56"
                    fill="none"
                    stroke="#007bcf"
                    strokeWidth="20"
                    strokeDasharray={`${procDash} ${circumference}`}
                    strokeDashoffset={-readyDash}
                    transform="rotate(-90 80 80)"
                  />
                )}
                {waitDash > 0 && (
                  <circle
                    cx="80"
                    cy="80"
                    r="56"
                    fill="none"
                    stroke="#cf8100"
                    strokeWidth="20"
                    strokeDasharray={`${waitDash} ${circumference}`}
                    strokeDashoffset={-(readyDash + procDash)}
                    transform="rotate(-90 80 80)"
                  />
                )}
                <text
                  x="80"
                  y="76"
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="700"
                  fill="#101719"
                >
                  {totalStatus}
                </text>
                <text
                  x="80"
                  y="95"
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="#3b4a58"
                >
                  Pesanan
                </text>
              </svg>

              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#16a34a]"
                    aria-hidden="true"
                  />
                  <span>Siap Diambil</span>
                  <strong className="ml-auto pl-4 tabular-nums">
                    ({readyCount})
                  </strong>
                </li>
                <li className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#007bcf]"
                    aria-hidden="true"
                  />
                  <span>Diproses</span>
                  <strong className="ml-auto pl-4 tabular-nums">
                    ({processingCount})
                  </strong>
                </li>
                <li className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full bg-[#cf8100]"
                    aria-hidden="true"
                  />
                  <span>Menunggu</span>
                  <strong className="ml-auto pl-4 tabular-nums">
                    ({waitingCount})
                  </strong>
                </li>
              </ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
