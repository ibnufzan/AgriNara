import Link from 'next/link';
import {
  AlertTriangle,
  BarChart3,
  Hourglass,
  Layers,
  Package,
  ShoppingBag,
  ShoppingCart,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import {
  formatStockInt,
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
  const lowStockItems = catalog
    .filter((item) => parseStockNumber(item.available) <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => parseStockNumber(a.available) - parseStockNumber(b.available));
  const lowStockCount = lowStockItems.length;
  const recentOrders = orders.slice(0, 2);

  // Build real 7-day order trend strictly from database orders
  const now = new Date();
  const buckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      key,
      label: dayFmt.format(d),
      total: 0,
    };
  });
  const bucketMap = new Map(buckets.map((b) => [b.key, b]));
  for (const row of orders) {
    if (['CANCELLED', 'REJECTED'].includes(row.order.status)) continue;
    const key = new Date(row.order.createdAt).toISOString().slice(0, 10);
    const b = bucketMap.get(key);
    if (!b) continue;
    b.total += 1;
  }
  const hasTrendData = buckets.some((b) => b.total > 0);
  const maxBar = Math.max(4, ...buckets.map((b) => b.total));

  // Donut calculations strictly from real active orders
  const totalStatus = readyCount + processingCount + waitingCount;
  const circumference = 2 * Math.PI * 56;
  const rawSegs = [
    { key: 'ready', count: readyCount, color: '#16a34a' },
    { key: 'proc', count: processingCount, color: '#007bcf' },
    { key: 'wait', count: waitingCount, color: '#eab308' },
  ].filter((s) => s.count > 0);
  const segGap = rawSegs.length > 1 ? 3 : 0;
  let runningOffset = 0;
  const donutArcs =
    totalStatus > 0
      ? rawSegs.map((s) => {
          const full = (s.count / totalStatus) * circumference;
          const length = Math.max(0, full - segGap);
          const dashOffset = -runningOffset;
          runningOffset += full;
          return {
            key: s.key,
            color: s.color,
            dashArray: `${length.toFixed(2)} ${circumference.toFixed(2)}`,
            dashOffset: dashOffset.toFixed(2),
          };
        })
      : [];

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
      icon: ShoppingCart,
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
          className="tone-green relative isolate flex items-center gap-4 overflow-hidden rounded-2xl border border-[#c8ebd0] bg-gradient-to-br from-[#e7faec] to-[#f4fdf6] p-5 hover:no-underline"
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
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </Link>

        <Link
          href={root + '/settlements'}
          className="tone-amber relative isolate flex items-center gap-4 overflow-hidden rounded-2xl border border-[#f6dfaf] bg-gradient-to-br from-[#fff7e6] to-[#fffcf4] p-5 hover:no-underline"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#fff1d4] text-[#cf8100]">
            <Hourglass size={24} aria-hidden="true" />
          </span>
          <div>
            <small className="block text-xs font-semibold text-[#3b4a58]">
              Menunggu Penyelesaian
            </small>
            <strong className="mt-0.5 block text-2xl font-bold tracking-tight text-[#b45309] tabular-nums">
              {money(totals.awaitingReceiptTotal + totals.activePipelineTotal)}
            </strong>
          </div>
          <span className="supplier-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </Link>
      </section>

      {/* Row 3: Tren Pesanan (7 Hari) + Status Pesanan */}
      <div className="supplier-grid-2">
        <section className="panel">
          <div className="supplier-card-head">
            <BarChart3 size={20} strokeWidth={2.2} aria-hidden="true" />
            <h2>Tren Pesanan (7 Hari)</h2>
          </div>

          {!hasTrendData ? (
            <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada transaksi pesanan dalam 7 hari terakhir. Grafik tren
              akan muncul otomatis setelah pesanan masuk tercatat.
            </div>
          ) : (
            <div>
              <svg
                viewBox="0 0 420 185"
                width="100%"
                role="img"
                aria-label="Grafik batang tren pesanan 7 hari terakhir"
              >
                <defs>
                  <linearGradient
                    id="supplierTrendBarGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#6ee768" />
                    <stop offset="100%" stopColor="#16a34a" />
                  </linearGradient>
                </defs>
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
                  const h = (b.total / maxBar) * 130;
                  const y = 152 - h;
                  return (
                    <g key={b.key}>
                      {h > 0 && (
                        <rect
                          x={x}
                          y={y}
                          width="30"
                          height={h}
                          rx="5"
                          fill="url(#supplierTrendBarGrad)"
                        >
                          <title>
                            {b.label}: {b.total} pesanan
                          </title>
                        </rect>
                      )}
                      <text
                        x={x + 15}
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
          <div className="supplier-card-head">
            <Layers size={20} strokeWidth={2.2} aria-hidden="true" />
            <h2>Status Pesanan</h2>
          </div>

          {totalStatus === 0 ? (
            <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada antrean pesanan aktif. Distribusi status pesanan akan
              tampil di sini setelah pesanan baru masuk.
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-around gap-5 pt-1">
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
                {donutArcs.map((arc) => (
                  <circle
                    key={arc.key}
                    cx="80"
                    cy="80"
                    r="56"
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="20"
                    strokeDasharray={arc.dashArray}
                    strokeDashoffset={arc.dashOffset}
                    transform="rotate(-90 80 80)"
                  />
                ))}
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
                    className="h-2.5 w-2.5 rounded-full bg-[#eab308]"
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

      {/* Row 4: Pesanan Terbaru + Peringatan Persediaan */}
      <div className="supplier-grid-2">
        <section className="panel">
          <div className="supplier-card-head">
            <ShoppingCart size={20} strokeWidth={2.2} aria-hidden="true" />
            <h2>Pesanan Terbaru</h2>
          </div>

          {recentOrders.length === 0 ? (
            <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada pesanan terbaru. Pesanan dari petani mitra akan muncul
              di sini setelah disetujui petugas lapangan.
            </div>
          ) : (
            <div className="supplier-ringkasan-list">
              {recentOrders.map((row) => {
                const items = row.request.items ?? [];
                const firstItem = items[0];
                const extraCount = items.length > 1 ? items.length - 1 : 0;
                const itemLabel = firstItem?.name
                  ? extraCount > 0
                    ? `${firstItem.name} (+${extraCount} lainnya)`
                    : firstItem.name
                  : `Pesanan ${row.number}`;
                return (
                  <Link
                    key={row.order.id}
                    href={root + '/orders'}
                    className="supplier-ringkasan-item"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span
                        className="supplier-ringkasan-icon bg-[#def8e2] text-[#0a9b26]"
                        aria-hidden="true"
                      >
                        <ShoppingBag size={19} />
                      </span>
                      <span className="min-w-0">
                        <strong className="block truncate text-sm text-[#101719]">
                          {itemLabel}
                        </strong>
                        <small className="mt-0.5 block truncate text-xs text-[#3b4a58]">
                          Petani {row.meta.farmerName} ·{' '}
                          {dateLabel(row.order.createdAt)}
                        </small>
                      </span>
                    </span>
                    <strong className="shrink-0 whitespace-nowrap text-sm text-[#101719] tabular-nums">
                      {money(row.request.total)}
                    </strong>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="supplier-card-head">
            <AlertTriangle size={20} strokeWidth={2.2} aria-hidden="true" />
            <h2>Peringatan Persediaan</h2>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              {catalog.length === 0
                ? 'Belum ada produk di katalog kios. Tambahkan produk untuk memantau batas persediaan.'
                : 'Semua stok produk dalam batas aman.'}
            </div>
          ) : (
            <div className="supplier-ringkasan-list">
              {lowStockItems.slice(0, 2).map((item) => (
                <Link
                  key={item.id}
                  href={root + '/inventory'}
                  className="supplier-ringkasan-item warn"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className="supplier-ringkasan-icon bg-[#fff1d4] text-[#cf8100]"
                      aria-hidden="true"
                    >
                      <AlertTriangle size={19} />
                    </span>
                    <span className="min-w-0">
                      <strong className="block truncate text-sm text-[#101719]">
                        {item.name}
                      </strong>
                      <small className="mt-0.5 block truncate text-xs text-[#3b4a58]">
                        Tersisa {formatStockInt(item.available)} {item.unit}
                      </small>
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
