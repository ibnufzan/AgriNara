import { Suspense } from 'react';
import Link from 'next/link';
import { DashboardRouteLoading } from '@/components/dashboard-route-loading';
import {
  AlertTriangle,
  ArrowRight,
  Hourglass,
  Package,
  ShoppingBag,
  ShoppingCart,
  TicketCheck,
  Wallet,
} from 'lucide-react';
import { money } from '@/features/contracts/model';
import { OrderStatusBadge } from '@/features/supplier/badges';
import {
  formatStockInt,
  LOW_STOCK_THRESHOLD,
  parseStockNumber,
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';
import {
  SupplierOrderTrendCard,
  type OrderTrendRange,
  type OrderTrendSeries,
} from '@/features/supplier/overview-charts';

const dayFmt = new Intl.DateTimeFormat('id-ID', {
  weekday: 'short',
  timeZone: 'Asia/Jakarta',
});

const monthFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'short',
  timeZone: 'Asia/Jakarta',
});

const jakartaKeyFmt = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Jakarta',
});

function summarizeOrderStatuses(
  list: Array<{ order: { status: string } }>,
): {
  doneCount: number;
  procCount: number;
  waitCount: number;
  totalCount: number;
  segs: [number, number, number];
} {
  let doneCount = 0;
  let procCount = 0;
  let waitCount = 0;

  for (const row of list) {
    const st = row.order.status;
    if (st === 'RECEIVED') doneCount += 1;
    else if (['CONFIRMED', 'PREPARING', 'READY', 'HANDED_OVER'].includes(st)) {
      procCount += 1;
    } else if (st === 'CREATED') {
      waitCount += 1;
    }
  }

  const totalCount = doneCount + procCount + waitCount;
  if (totalCount === 0) {
    return { doneCount: 0, procCount: 0, waitCount: 0, totalCount: 0, segs: [0, 0, 0] };
  }

  const donePct = Math.round((doneCount / totalCount) * 100);
  const procPct = Math.round((procCount / totalCount) * 100);
  const waitPct = Math.max(0, 100 - donePct - procPct);
  return {
    doneCount,
    procCount,
    waitCount,
    totalCount,
    segs: [donePct, procPct, waitPct],
  };
}

function niceMaxY(values: number[]) {
  const peak = Math.max(0, ...values);
  if (peak <= 4) return 4;
  return Math.ceil(peak / 4) * 4;
}

async function SupplierHomeContent() {
  const { scope } = await supplierContext();
  const { orders, catalog, totals } = await supplierDashboardData(scope);

  const root = '/supplier/dashboard';
  const validOrders = orders.filter(
    (row) => !['CANCELLED', 'REJECTED'].includes(row.order.status),
  );
  const activeOrders = orders.filter((row) =>
    ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(row.order.status),
  );
  const readyCount = orders.filter((row) => row.order.status === 'READY').length;

  const radarItems = [...catalog].sort(
    (a, b) => parseStockNumber(a.available) - parseStockNumber(b.available),
  );
  const lowStockCount = radarItems.filter(
    (item) => parseStockNumber(item.available) <= LOW_STOCK_THRESHOLD,
  ).length;
  const recentOrders = (activeOrders.length > 0 ? activeOrders : orders).slice(
    0,
    4,
  );

  // Build real 7d / 4w / 3m order trend series strictly from database orders
  const now = new Date();
  const nowMs = now.getTime();
  const dayMs = 86_400_000;

  // 1) 7 Hari
  const dayBuckets = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(nowMs - (6 - i) * dayMs);
    return {
      key: jakartaKeyFmt.format(d),
      label: dayFmt.format(d),
      count: 0,
    };
  });
  const dayBucketMap = new Map(dayBuckets.map((b) => [b.key, b]));
  const orders7d: typeof validOrders = [];
  for (const row of validOrders) {
    const key = jakartaKeyFmt.format(new Date(row.order.createdAt));
    const bucket = dayBucketMap.get(key);
    if (bucket) {
      bucket.count += 1;
      orders7d.push(row);
    }
  }
  const values7d = dayBuckets.map((b) => b.count);

  // 2) 4 Minggu
  const weekCounts = [0, 0, 0, 0];
  const orders4w: typeof validOrders = [];
  for (const row of validOrders) {
    const diffDays = Math.floor(
      (nowMs - new Date(row.order.createdAt).getTime()) / dayMs,
    );
    if (diffDays >= 0 && diffDays < 28) {
      const idx = 3 - Math.floor(diffDays / 7);
      weekCounts[idx] += 1;
      orders4w.push(row);
    }
  }

  // 3) 3 Bulan
  const monthBuckets = Array.from({ length: 3 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (2 - i), 15);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: monthFmt.format(d),
      count: 0,
    };
  });
  const monthBucketMap = new Map(monthBuckets.map((b) => [b.key, b]));
  const orders3m: typeof validOrders = [];
  for (const row of validOrders) {
    const created = new Date(row.order.createdAt);
    const key = jakartaKeyFmt.format(created).slice(0, 7);
    const bucket = monthBucketMap.get(key);
    if (bucket) {
      bucket.count += 1;
      orders3m.push(row);
    }
  }
  const values3m = monthBuckets.map((b) => b.count);

  const trendSeries: Record<OrderTrendRange, OrderTrendSeries> = {
    '7d': {
      subtitle: 'Jumlah pesanan masuk 7 hari terakhir.',
      labels: dayBuckets.map((b) => b.label),
      values: values7d,
      maxY: niceMaxY(values7d),
      ...summarizeOrderStatuses(orders7d),
    },
    '4w': {
      subtitle: 'Jumlah pesanan masuk 4 minggu terakhir.',
      labels: ['Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4'],
      values: weekCounts,
      maxY: niceMaxY(weekCounts),
      ...summarizeOrderStatuses(orders4w),
    },
    '3m': {
      subtitle: 'Jumlah pesanan masuk 3 bulan terakhir.',
      labels: monthBuckets.map((b) => b.label),
      values: values3m,
      maxY: niceMaxY(values3m),
      ...summarizeOrderStatuses(orders3m),
    },
  };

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

      {/* Row 1: 4 tonal KPI cards */}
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

      {/* Row 3: Tren Pesanan (Smooth Area + Range Switcher + Gauge) + Radar Persediaan */}
      <div className="supplier-ringkasan-charts">
        <SupplierOrderTrendCard series={trendSeries} />

        <section className="panel flex flex-col">
          <div className="flex items-start justify-between gap-2.5">
            <div>
              <h2>Radar Persediaan</h2>
              <p className="mt-0.5 text-xs text-[#3b4a58]">
                Urutan produk dari stok paling kritis.
              </p>
            </div>
            <Link
              href={root + '/inventory'}
              className="text-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
            >
              <span>Kelola</span>
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {radarItems.length === 0 ? (
            <div className="mt-4 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
              Belum ada produk di katalog kios. Tambahkan produk di menu Katalog
              Produk untuk memantau radar persediaan.
            </div>
          ) : (
            <div
              className="supplier-radar-scroll"
              aria-label="Daftar pantauan persediaan produk"
            >
              {radarItems.map((item) => {
                const stock = parseStockNumber(item.available);
                const isCritical = stock <= LOW_STOCK_THRESHOLD;
                const isLow = !isCritical && stock <= 15;
                const fillColor = isCritical
                  ? '#d92d20'
                  : isLow
                    ? '#cf8100'
                    : '#16a34a';
                const statusLabel = isCritical
                  ? 'Kritis'
                  : isLow
                    ? 'Menipis'
                    : 'Aman';
                const badgeCls = isCritical
                  ? 'bg-[#fee2e2] text-[#9e351c]'
                  : isLow
                    ? 'bg-[#fff1d4] text-[#8a5300]'
                    : 'bg-[#def8e2] text-[#08752a]';
                const ratio =
                  stock === 0
                    ? 0
                    : Math.max(6, Math.min(100, Math.round((stock / 30) * 100)));

                return (
                  <Link
                    key={item.id}
                    href={root + '/inventory'}
                    className="supplier-radar-row"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="truncate text-[13px] text-[#101719]">
                        {item.name}
                      </strong>
                      <span
                        className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${badgeCls}`}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#3b4a58]">
                      <span>Batas min {LOW_STOCK_THRESHOLD} {item.unit}</span>
                      <span className="tabular-nums">
                        <strong className="text-[#101719]">
                          {formatStockInt(item.available)}
                        </strong>{' '}
                        {item.unit}
                      </span>
                    </div>
                    <div className="supplier-radar-track">
                      <div
                        className="supplier-radar-fill"
                        style={{ width: `${ratio}%`, background: fillColor }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Row 4: Full-width Pesanan Terbaru (Opsi A) */}
      <section className="panel" aria-label="Pesanan terbaru">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-2.5">
            <span
              className="mt-0.5 shrink-0 text-[#08a630]"
              aria-hidden="true"
            >
              <ShoppingCart size={20} strokeWidth={2.2} />
            </span>
            <div>
              <h2>Pesanan Terbaru</h2>
              <p className="mt-0.5 text-xs text-[#3b4a58]">
                Pesanan aktif terbaru dari petani mitra yang siap
                ditindaklanjuti.
              </p>
            </div>
          </div>
          <Link
            href={root + '/orders'}
            className="text-link inline-flex items-center gap-1 text-xs whitespace-nowrap"
          >
            <span>Lihat Semua</span>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="mt-3.5 rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
            Belum ada pesanan terbaru. Pesanan dari petani mitra akan muncul di
            sini setelah disetujui petugas lapangan.
          </div>
        ) : (
          <div className="mt-3.5 grid gap-2.5">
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
                <div key={row.order.id} className="supplier-recent-row">
                  <div className="flex min-w-[220px] flex-1 items-center gap-3">
                    <span
                      className="supplier-ringkasan-icon bg-[#def8e2] text-[#0a9b26]"
                      aria-hidden="true"
                    >
                      <ShoppingBag size={19} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-sm text-[#101719]">
                        {itemLabel}
                      </strong>
                      <small className="mt-0.5 block truncate text-xs text-[#3b4a58]">
                        {row.number} · Petani {row.meta.farmerName} ·{' '}
                        {row.meta.companyName}
                      </small>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <OrderStatusBadge status={row.order.status} />
                    <strong className="min-w-[104px] text-right text-sm text-[#101719] tabular-nums">
                      {money(row.request.total)}
                    </strong>
                    <Link
                      href={root + '/orders'}
                      className="secondary inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#dce5f0] px-3 py-1.5 text-xs font-semibold hover:no-underline"
                    >
                      Detail
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

export default function SupplierHomePage() {
  return (
    <Suspense fallback={<DashboardRouteLoading />}>
      <SupplierHomeContent />
    </Suspense>
  );
}
