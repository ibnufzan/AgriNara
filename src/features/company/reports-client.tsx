'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Building2,
  Calendar,
  ChevronDown,
  Coins,
  Download,
  Eye,
  FileText,
  Info,
  List,
  Package,
  PieChart,
  Printer,
  ShoppingBasket,
  Sprout,
} from 'lucide-react';
import type { companyReportsOverview } from '@/features/company/data';
import { describeAuditAction } from '@/features/operations/audit-labels';

type ReportsData = Awaited<ReturnType<typeof companyReportsOverview>>;

type ReportTab =
  | 'ringkasan'
  | 'kontrak'
  | 'modal'
  | 'operasional'
  | 'panen'
  | 'audit';

type ExportKind =
  | 'summary'
  | 'contracts'
  | 'escrow'
  | 'cultivation'
  | 'procurement'
  | 'harvest'
  | 'audit'
  | 'ai';

const TABS: Array<{ id: ReportTab; label: string }> = [
  { id: 'ringkasan', label: 'Ringkasan' },
  { id: 'kontrak', label: 'Kontrak' },
  { id: 'modal', label: 'Penggunaan Modal' },
  { id: 'operasional', label: 'Operasional' },
  { id: 'panen', label: 'Hasil Panen' },
  { id: 'audit', label: 'Audit & Aktivitas' },
];

const EXPORT_OPTIONS: Array<{
  kind: ExportKind;
  label: string;
  sub: string;
}> = [
  {
    kind: 'summary',
    label: 'Ringkasan Eksekutif (.csv)',
    sub: 'KPI utama & saldo modal virtual',
  },
  {
    kind: 'contracts',
    label: 'Laporan Kontrak (.csv)',
    sub: 'Daftar kontrak, komoditas & status',
  },
  {
    kind: 'escrow',
    label: 'Laporan Penggunaan Modal (.csv)',
    sub: 'Realisasi & sisa modal virtual per kontrak',
  },
  {
    kind: 'cultivation',
    label: 'Laporan Progress Budidaya (.csv)',
    sub: 'Fase budidaya, risiko & verifikasi',
  },
  {
    kind: 'procurement',
    label: 'Laporan Pengadaan (.csv)',
    sub: 'Transaksi sarana produksi & kios',
  },
  {
    kind: 'harvest',
    label: 'Laporan Hasil Panen (.csv)',
    sub: 'Estimasi & target panen per kontrak',
  },
  {
    kind: 'audit',
    label: 'Laporan Audit Aktivitas (.csv)',
    sub: 'Riwayat tindakan sistem & aktor',
  },
  {
    kind: 'ai',
    label: 'Laporan Aktivitas AI (.csv)',
    sub: 'Eksekusi & rekomendasi Agentic AI',
  },
];

const STAGE_STEPS = [
  { key: 'persiapan', label: 'Persiapan Lahan', rank: 1 },
  { key: 'penanaman', label: 'Penanaman', rank: 2 },
  { key: 'vegetatif', label: 'Perawatan', rank: 3 },
  { key: 'generatif', label: 'Pemupukan', rank: 4 },
  { key: 'panen', label: 'Panen', rank: 5 },
] as const;

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 1,
});

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

function formatIdr(value: number) {
  return idrFormatter.format(Math.max(0, Math.round(value)));
}

function formatDateTime(iso: string | null) {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return dateTimeFormatter.format(date).replace('.', ':');
}

function formatShortDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return shortDateFormatter.format(date);
}

function monthKeyFromIso(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  return year && month ? `${year}-${month}` : '';
}

function stageRank(stage: string): number {
  const normalized = stage.trim().toLowerCase();
  if (normalized.includes('panen')) return 5;
  if (
    normalized.includes('generatif') ||
    normalized.includes('pemupukan') ||
    normalized.includes('bunga') ||
    normalized.includes('buah')
  ) {
    return 4;
  }
  if (
    normalized.includes('vegetatif') ||
    normalized.includes('perawatan') ||
    normalized.includes('tumbuh')
  ) {
    return 3;
  }
  if (normalized.includes('tanam')) return 2;
  if (normalized.includes('persiapan') || normalized.includes('olah')) return 1;
  return 2;
}

function statusLabel(status: string): string {
  const map: Record<string, string> = {
    ACTIVE: 'Aktif',
    COMPLETED: 'Selesai',
    PENDING_ACCEPTANCE: 'Menunggu Petani',
    ACCEPTED: 'Disetujui Petani',
    DRAFT: 'Draf',
    SUSPENDED: 'Ditangguhkan',
    REJECTED: 'Ditolak',
    CANCELLED: 'Dibatalkan',
    VERIFIED: 'Terverifikasi',
    SUBMITTED: 'Menunggu Verifikasi',
    REVISION_REQUESTED: 'Perlu Revisi',
    PENDING_APPROVAL: 'Menunggu Persetujuan',
    APPROVED: 'Disetujui',
    CREATED: 'Pesanan Baru',
    CONFIRMED: 'Dikonfirmasi',
    PREPARING: 'Disiapkan',
    READY: 'Siap Diambil',
    HANDED_OVER: 'Diserahkan',
    SETTLED: 'Selesai',
  };
  return map[status] ?? status;
}

function statusTone(status: string): 'green' | 'amber' | 'blue' | 'violet' | 'red' {
  if (['ACTIVE', 'VERIFIED', 'APPROVED', 'SETTLED', 'COMPLETED'].includes(status)) {
    return 'green';
  }
  if (
    ['PENDING_ACCEPTANCE', 'SUBMITTED', 'PENDING_APPROVAL', 'REVISION_REQUESTED', 'PREPARING'].includes(
      status,
    )
  ) {
    return 'amber';
  }
  if (['READY', 'CONFIRMED', 'CREATED', 'ACCEPTED'].includes(status)) {
    return 'blue';
  }
  if (['HANDED_OVER'].includes(status)) return 'violet';
  return 'red';
}

function formatHarvestTotal(
  items: Array<{ target: number; unit: string }>,
): { primary: string; unitHint: string } {
  if (!items.length) {
    return { primary: '0 Ton', unitHint: 'Belum ada kontrak aktif' };
  }
  let totalKg = 0;
  let hasWeight = false;
  let fallbackSum = 0;
  let fallbackUnit = items[0]?.unit ?? 'unit';

  for (const item of items) {
    const u = item.unit.trim().toLowerCase();
    if (u === 'ton' || u === 't') {
      totalKg += item.target * 1000;
      hasWeight = true;
    } else if (u === 'kuintal' || u === 'kw') {
      totalKg += item.target * 100;
      hasWeight = true;
    } else if (u === 'kg' || u === 'kilogram') {
      totalKg += item.target;
      hasWeight = true;
    } else {
      fallbackSum += item.target;
      fallbackUnit = item.unit;
    }
  }

  if (hasWeight) {
    if (totalKg >= 1000) {
      return {
        primary: `${numberFormatter.format(totalKg / 1000)} Ton`,
        unitHint: 'Estimasi target dari kontrak aktif',
      };
    }
    return {
      primary: `${numberFormatter.format(totalKg)} kg`,
      unitHint: 'Estimasi target dari kontrak aktif',
    };
  }

  return {
    primary: `${numberFormatter.format(fallbackSum)} ${fallbackUnit}`,
    unitHint: 'Estimasi target dari kontrak aktif',
  };
}

export function CompanyReportsClient({
  companyId,
  data,
  periods,
  defaultPeriodLabel,
}: {
  companyId: string;
  data: ReportsData;
  periods: Array<{ value: string; label: string }>;
  defaultPeriodLabel: string;
}) {
  const [activeTab, setActiveTab] = useState<ReportTab>('ringkasan');
  const [period, setPeriod] = useState<string>('all');
  const [farmFilter, setFarmFilter] = useState<string>('all');
  const [exportOpen, setExportOpen] = useState(false);
  const [showCapitalInfo, setShowCapitalInfo] = useState(false);

  const exportRef = useRef<HTMLDivElement>(null);
  const exportBtnRef = useRef<HTMLButtonElement>(null);
  const root = `/company/${companyId}`;

  useEffect(() => {
    if (!exportOpen) return;
    function onMouseDown(event: MouseEvent) {
      if (
        exportRef.current &&
        !exportRef.current.contains(event.target as Node)
      ) {
        setExportOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setExportOpen(false);
        exportBtnRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [exportOpen]);

  const recentTwoMonths = useMemo(() => {
    const keys = new Set<string>();
    for (const item of periods.slice(2, 4)) {
      keys.add(item.value);
    }
    return keys;
  }, [periods]);

  const matchesPeriod = useMemo(() => {
    return (iso: string) => {
      if (period === 'all') return true;
      const key = monthKeyFromIso(iso);
      if (period === 'last2') return recentTwoMonths.has(key);
      return key === period;
    };
  }, [period, recentTwoMonths]);

  const selectedPeriodLabel = useMemo(() => {
    const found = periods.find((item) => item.value === period);
    return found ? found.label : defaultPeriodLabel;
  }, [periods, period, defaultPeriodLabel]);

  const selectedScopeLabel = useMemo(() => {
    if (farmFilter === 'all') return 'Semua Lahan';
    const farm = data.farms.find((item) => item.id === farmFilter);
    return farm ? farm.name : 'Semua Lahan';
  }, [farmFilter, data.farms]);

  const filteredContracts = useMemo(() => {
    return data.contracts.filter((item) => {
      if (farmFilter !== 'all' && item.farmId !== farmFilter) return false;
      if (period !== 'all' && !matchesPeriod(item.updatedAt)) return false;
      return true;
    });
  }, [data.contracts, farmFilter, period, matchesPeriod]);

  const filteredFarms = useMemo(() => {
    if (farmFilter === 'all') return data.farms;
    return data.farms.filter((item) => item.id === farmFilter);
  }, [data.farms, farmFilter]);

  const filteredReports = useMemo(() => {
    return data.reports.filter((item) => {
      if (farmFilter !== 'all' && item.farmId !== farmFilter) return false;
      if (period !== 'all' && !matchesPeriod(item.createdAt)) return false;
      return true;
    });
  }, [data.reports, farmFilter, period, matchesPeriod]);

  const filteredProcurements = useMemo(() => {
    return data.procurements.filter((item) => {
      if (farmFilter !== 'all' && item.farmId !== farmFilter) return false;
      if (period !== 'all' && !matchesPeriod(item.createdAt)) return false;
      return true;
    });
  }, [data.procurements, farmFilter, period, matchesPeriod]);

  const filteredAudit = useMemo(() => {
    return data.auditLogs.filter((item) =>
      period === 'all' ? true : matchesPeriod(item.createdAt),
    );
  }, [data.auditLogs, period, matchesPeriod]);

  const filteredAgentRuns = useMemo(() => {
    return data.agentRuns.filter((item) =>
      period === 'all' ? true : matchesPeriod(item.createdAt),
    );
  }, [data.agentRuns, period, matchesPeriod]);

  // KPI Aggregates
  const activeContracts = useMemo(
    () => filteredContracts.filter((c) => c.status === 'ACTIVE'),
    [filteredContracts],
  );

  const capital = useMemo(() => {
    let total = 0;
    let disbursed = 0;
    let reserved = 0;
    let available = 0;
    for (const c of filteredContracts) {
      total += c.escrowTotal;
      disbursed += c.escrowDisbursed;
      reserved += c.escrowReserved;
      available += c.escrowAvailable;
    }
    const used = disbursed + reserved;
    const remaining = Math.max(0, total - disbursed);
    const disbursedPct = total > 0 ? Math.round((disbursed / total) * 100) : 0;
    const reservedPct = total > 0 ? Math.round((reserved / total) * 100) : 0;
    const remainingPct = Math.max(0, 100 - disbursedPct);
    const availablePct = Math.max(0, 100 - disbursedPct - reservedPct);
    return {
      total,
      disbursed,
      reserved,
      available,
      used,
      remaining,
      disbursedPct,
      reservedPct,
      remainingPct,
      availablePct,
    };
  }, [filteredContracts]);

  const harvestStats = useMemo(() => {
    const source = activeContracts.length ? activeContracts : filteredContracts;
    const crops = new Set(source.map((c) => c.crop));
    const formatted = formatHarvestTotal(
      source.map((c) => ({ target: c.target, unit: c.unit })),
    );
    return {
      ...formatted,
      cropCount: crops.size,
    };
  }, [activeContracts, filteredContracts]);

  // Cultivation Stage Progress Bars (cumulative progression across monitored farms)
  const stageBars = useMemo(() => {
    const totalFarms = Math.max(1, filteredFarms.length);
    const latestRankByFarm = new Map<string, number>();

    for (const rep of filteredReports) {
      if (rep.status === 'REJECTED') continue;
      const rank = stageRank(rep.stage);
      const prev = latestRankByFarm.get(rep.farmId) ?? 0;
      if (rank > prev) latestRankByFarm.set(rep.farmId, rank);
    }

    // Fallback: if farms have active contracts but no reports yet, mark as stage 1
    for (const contract of activeContracts) {
      if (!latestRankByFarm.has(contract.farmId)) {
        latestRankByFarm.set(contract.farmId, 1);
      }
    }

    const activeFarmsWithRank = Array.from(latestRankByFarm.values());

    return STAGE_STEPS.map((step) => {
      const reached = activeFarmsWithRank.filter((r) => r >= step.rank).length;
      const pct =
        filteredFarms.length > 0
          ? Math.round((reached / totalFarms) * 100)
          : 0;
      const color =
        pct >= 80 ? '#229648' : pct > 0 ? '#6ad45b' : '#dce6e0';
      return {
        ...step,
        reached,
        pct,
        color,
      };
    });
  }, [filteredFarms, filteredReports, activeContracts]);

  // Recent report summary rows (matching Daftar Laporan Terbaru)
  const latestCatalogRows = useMemo(() => {
    const latestReportAt = filteredReports[0]?.createdAt ?? null;
    const latestEscrowAt =
      filteredContracts[0]?.updatedAt ?? filteredProcurements[0]?.createdAt ?? null;
    const latestHarvestAt = activeContracts[0]?.updatedAt ?? filteredContracts[0]?.updatedAt ?? null;
    const latestAuditAt =
      filteredAudit[0]?.createdAt ?? filteredAgentRuns[0]?.createdAt ?? null;
    const latestContractAt = filteredContracts[0]?.updatedAt ?? null;

    const periodText =
      period === 'all' ? defaultPeriodLabel : selectedPeriodLabel;

    return [
      {
        id: 'cultivation',
        name: 'Laporan Progress Budidaya',
        period: periodText,
        category: 'Operasional',
        categoryTone: 'green' as const,
        scope: selectedScopeLabel,
        createdAt: latestReportAt,
        targetTab: 'operasional' as ReportTab,
        exportKind: 'cultivation' as ExportKind,
      },
      {
        id: 'escrow',
        name: 'Laporan Penggunaan Modal',
        period: periodText,
        category: 'Modal',
        categoryTone: 'amber' as const,
        scope: selectedScopeLabel,
        createdAt: latestEscrowAt,
        targetTab: 'modal' as ReportTab,
        exportKind: 'escrow' as ExportKind,
      },
      {
        id: 'harvest',
        name: 'Laporan Realisasi & Target Panen',
        period: periodText,
        category: 'Hasil Panen',
        categoryTone: 'violet' as const,
        scope: selectedScopeLabel,
        createdAt: latestHarvestAt,
        targetTab: 'panen' as ReportTab,
        exportKind: 'harvest' as ExportKind,
      },
      {
        id: 'audit',
        name: 'Laporan Audit Aktivitas',
        period: periodText,
        category: 'Audit',
        categoryTone: 'blue' as const,
        scope: 'Semua Lahan',
        createdAt: latestAuditAt,
        targetTab: 'audit' as ReportTab,
        exportKind: 'audit' as ExportKind,
      },
      {
        id: 'contracts',
        name: 'Rekap Kontrak Kemitraan',
        period: periodText,
        category: 'Kontrak',
        categoryTone: 'green' as const,
        scope: selectedScopeLabel,
        createdAt: latestContractAt,
        targetTab: 'kontrak' as ReportTab,
        exportKind: 'contracts' as ExportKind,
      },
    ];
  }, [
    filteredReports,
    filteredContracts,
    filteredProcurements,
    activeContracts,
    filteredAudit,
    filteredAgentRuns,
    period,
    defaultPeriodLabel,
    selectedPeriodLabel,
    selectedScopeLabel,
  ]);

  const exportUrl = (kind: ExportKind) =>
    `/api/v1/companies/current/report-summary?companyId=${companyId}&type=${kind}`;

  // Donut geometry (r=64, circumference=2*PI*64 = 402.12)
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const disbursedArc = (capital.disbursedPct / 100) * circumference;
  const reservedArc = (capital.reservedPct / 100) * circumference;

  return (
    <div className="rpt-body">
      {/* Unified Controls Panel: Category Tabs + Filters + Export */}
      <section className="panel rpt-controls-panel" aria-label="Kontrol laporan">
        <div className="rpt-controls-top">
          <div
            className="company-seg rpt-tabs-bar"
            role="tablist"
            aria-label="Kategori laporan"
          >
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className="company-seg-btn"
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="rpt-export-wrap" ref={exportRef}>
            <button
              ref={exportBtnRef}
              type="button"
              className="primary rpt-export-btn"
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              onClick={() => setExportOpen((prev) => !prev)}
            >
              <Download size={16} aria-hidden="true" />
              <span>Ekspor Laporan</span>
              <ChevronDown
                size={15}
                aria-hidden="true"
                className={exportOpen ? 'rpt-caret is-open' : 'rpt-caret'}
              />
            </button>

            {exportOpen && (
              <div
                className="rpt-export-menu"
                role="menu"
                aria-label="Pilihan ekspor laporan"
              >
                {EXPORT_OPTIONS.map((opt) => (
                  <a
                    key={opt.kind}
                    href={exportUrl(opt.kind)}
                    role="menuitem"
                    onClick={() => setExportOpen(false)}
                  >
                    <Download size={15} aria-hidden="true" />
                    <span>
                      <strong>{opt.label}</strong>
                      <small>{opt.sub}</small>
                    </span>
                  </a>
                ))}
                <button
                  type="button"
                  role="menuitem"
                  className="rpt-export-print"
                  onClick={() => {
                    setExportOpen(false);
                    window.print();
                  }}
                >
                  <Printer size={15} aria-hidden="true" />
                  <span>
                    <strong>Cetak / Simpan PDF</strong>
                    <small>Cetak ringkasan halaman aktif</small>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="rpt-toolbar">
          <div className="rpt-filters">
            <div className="rpt-filter-group">
              <label htmlFor="rpt-period-select">Periode</label>
              <div className="rpt-select-shell">
                <Calendar size={15} aria-hidden="true" />
                <select
                  id="rpt-period-select"
                  value={period}
                  onChange={(event) => setPeriod(event.target.value)}
                >
                  {periods.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className="rpt-select-caret"
                />
              </div>
            </div>

            <div className="rpt-filter-group">
              <label htmlFor="rpt-farm-select">Cakupan Lahan</label>
              <div className="rpt-select-shell">
                <Building2 size={15} aria-hidden="true" />
                <select
                  id="rpt-farm-select"
                  value={farmFilter}
                  onChange={(event) => setFarmFilter(event.target.value)}
                >
                  <option value="all">Semua Lahan ({data.farms.length})</option>
                  {data.farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  aria-hidden="true"
                  className="rpt-select-caret"
                />
              </div>
            </div>
          </div>

          <span className="rpt-scope-meta">
            Menampilkan <strong>{selectedScopeLabel}</strong> ·{' '}
            {selectedPeriodLabel}
          </span>
        </div>
      </section>

      {/* TAB 1: RINGKASAN */}
      {activeTab === 'ringkasan' && (
        <>
          {/* 4 KPI Cards matching Ringkasan (.company-metric) */}
          <section className="company-metrics !mb-0" aria-label="Ringkasan metrik utama">
            <article className="company-metric company-metric-count tone-green">
              <span className="company-metric-icon" aria-hidden="true">
                <FileText size={23} />
              </span>
              <span className="company-metric-copy">
                <span>Kontrak Aktif</span>
                <strong>{activeContracts.length}</strong>
                <small className="rpt-kpi-sub">
                  {filteredContracts.length} total kontrak tercatat
                </small>
              </span>
              <span className="company-metric-foliage" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </article>

            <article className="company-metric company-metric-money tone-blue">
              <span className="company-metric-icon" aria-hidden="true">
                <Coins size={23} />
              </span>
              <span className="company-metric-copy">
                <span>Modal Tersalurkan</span>
                <strong>{formatIdr(capital.disbursed)}</strong>
                <small className="rpt-kpi-sub">
                  {capital.disbursedPct}% dari {formatIdr(capital.total)}
                </small>
              </span>
            </article>

            <article className="company-metric company-metric-count tone-amber">
              <span className="company-metric-icon" aria-hidden="true">
                <Sprout size={23} />
              </span>
              <span className="company-metric-copy">
                <span>Lahan Terpantau</span>
                <strong>{filteredFarms.length}</strong>
                <small className="rpt-kpi-sub">
                  Total lahan dalam kemitraan
                </small>
              </span>
              <span className="company-metric-foliage" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </article>

            <article className="company-metric company-metric-count tone-violet">
              <span className="company-metric-icon" aria-hidden="true">
                <ShoppingBasket size={23} />
              </span>
              <span className="company-metric-copy">
                <span>Target Panen</span>
                <strong>{harvestStats.primary}</strong>
                <small className="rpt-kpi-sub">
                  {harvestStats.cropCount > 0
                    ? `${harvestStats.cropCount} komoditas · kontrak aktif`
                    : harvestStats.unitHint}
                </small>
              </span>
              <span className="company-metric-foliage" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </article>
          </section>

          {/* 2-Column Analytics Charts Row */}
          <section className="rpt-charts-grid" aria-label="Grafik analisis">
            {/* Donut: Realisasi Penggunaan Modal */}
            <article className="company-card rpt-card">
              <div className="company-card-heading">
                <div className="company-card-heading-left">
                  <PieChart size={22} aria-hidden="true" />
                  <div className="min-w-0">
                    <h2>Realisasi Penggunaan Modal</h2>
                    <p>Proporsi modal tersalurkan, dicadangkan, dan tersedia.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="rpt-info-btn"
                  aria-label="Informasi modal virtual"
                  aria-expanded={showCapitalInfo}
                  onClick={() => setShowCapitalInfo((prev) => !prev)}
                >
                  <Info size={16} aria-hidden="true" />
                </button>
              </div>

              {showCapitalInfo && (
                <p className="rpt-info-note">
                  Angka modal berasal dari pencatatan alokasi modal virtual
                  (Escrow Guard) yang terikat pada kontrak kemitraan aktif.
                </p>
              )}

              <div className="rpt-donut-layout">
                <div
                  className="rpt-donut-wrap"
                  role="img"
                  aria-label={`Realisasi modal tersalurkan ${capital.disbursedPct} persen dari total ${formatIdr(capital.total)}`}
                >
                  <svg viewBox="0 0 180 180" className="rpt-donut-svg">
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="#229648"
                      strokeWidth="22"
                    />
                    {capital.reservedPct > 0 && (
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="none"
                        stroke="#f4b429"
                        strokeWidth="22"
                        strokeDasharray={`${reservedArc} ${circumference}`}
                        strokeDashoffset={-disbursedArc}
                        transform="rotate(-90 90 90)"
                      />
                    )}
                    {capital.disbursedPct > 0 && (
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="none"
                        stroke="#2589d8"
                        strokeWidth="22"
                        strokeDasharray={`${disbursedArc} ${circumference}`}
                        transform="rotate(-90 90 90)"
                      />
                    )}
                  </svg>
                  <div className="rpt-donut-center">
                    <strong>{capital.disbursedPct}%</strong>
                    <span>Tersalurkan</span>
                  </div>
                </div>

                <div className="rpt-donut-legend">
                  <div className="rpt-legend-row">
                    <span className="rpt-legend-label">
                      <i
                        className="rpt-dot"
                        style={{ backgroundColor: '#2589d8' }}
                      />
                      Tersalurkan
                    </span>
                    <span className="rpt-legend-val">
                      {formatIdr(capital.disbursed)}{' '}
                      <em>({capital.disbursedPct}%)</em>
                    </span>
                  </div>
                  <div className="rpt-legend-row">
                    <span className="rpt-legend-label">
                      <i
                        className="rpt-dot"
                        style={{ backgroundColor: '#f4b429' }}
                      />
                      Dicadangkan
                    </span>
                    <span className="rpt-legend-val">
                      {formatIdr(capital.reserved)}{' '}
                      <em>({capital.reservedPct}%)</em>
                    </span>
                  </div>
                  <div className="rpt-legend-row">
                    <span className="rpt-legend-label">
                      <i
                        className="rpt-dot"
                        style={{ backgroundColor: '#229648' }}
                      />
                      Tersedia
                    </span>
                    <span className="rpt-legend-val">
                      {formatIdr(capital.available)}{' '}
                      <em>({capital.availablePct}%)</em>
                    </span>
                  </div>

                  <div className="rpt-legend-total">
                    <span>Total Modal</span>
                    <strong>{formatIdr(capital.total)}</strong>
                  </div>
                </div>
              </div>
            </article>

            {/* Vertical Bar Chart: Progress Budidaya per Fase */}
            <article className="company-card rpt-card">
              <div className="company-card-heading">
                <div className="company-card-heading-left">
                  <Sprout size={22} aria-hidden="true" />
                  <div className="min-w-0">
                    <h2>Progress Budidaya per Fase</h2>
                    <p>Persentase lahan mitra yang mencapai tiap tahapan.</p>
                  </div>
                </div>
              </div>

              <div className="rpt-bar-chart">
                <div className="rpt-bar-yaxis" aria-hidden="true">
                  <span>100%</span>
                  <span>80%</span>
                  <span>60%</span>
                  <span>40%</span>
                  <span>20%</span>
                  <span>0%</span>
                </div>

                <div className="rpt-bar-plot">
                  <div className="rpt-bar-grid" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                  </div>
                  <div className="rpt-bars">
                    {stageBars.map((bar) => (
                      <div key={bar.key} className="rpt-bar-col">
                        <div className="rpt-bar-track">
                          <span className="rpt-bar-pct">{bar.pct}%</span>
                          <div
                            className="rpt-bar-fill"
                            style={{
                              height: `${Math.max(bar.pct, bar.pct > 0 ? 8 : 2)}%`,
                              backgroundColor: bar.color,
                            }}
                            title={`${bar.label}: ${bar.reached} dari ${filteredFarms.length} lahan (${bar.pct}%)`}
                          />
                        </div>
                        <span className="rpt-bar-label">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          </section>

          {/* Daftar Laporan Terbaru */}
          <section className="company-card rpt-card" aria-label="Daftar laporan terbaru">
            <div className="company-card-heading">
              <div className="company-card-heading-left">
                <List size={22} aria-hidden="true" />
                <div className="min-w-0">
                  <h2>Daftar Laporan Terbaru</h2>
                  <p>Rekap siap tinjau dan unduh dalam format CSV.</p>
                </div>
              </div>
            </div>

            <div className="rpt-table-wrap">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Nama Laporan</th>
                    <th>Periode</th>
                    <th>Kategori</th>
                    <th>Cakupan</th>
                    <th>Diperbarui</th>
                    <th className="rpt-col-actions">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {latestCatalogRows.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <span className="rpt-name-cell">
                          <span className="rpt-doc-icon" aria-hidden="true">
                            <FileText size={16} />
                          </span>
                          <strong>{row.name}</strong>
                        </span>
                      </td>
                      <td>{row.period}</td>
                      <td>
                        <span
                          className={`rpt-pill rpt-pill-${row.categoryTone}`}
                        >
                          {row.category}
                        </span>
                      </td>
                      <td>{row.scope}</td>
                      <td className="tabular-nums">
                        {formatDateTime(row.createdAt)} WIB
                      </td>
                      <td className="rpt-col-actions">
                        <div className="rpt-row-actions">
                          <button
                            type="button"
                            className="rpt-icon-btn"
                            title={`Lihat detail ${row.name}`}
                            aria-label={`Lihat detail ${row.name}`}
                            onClick={() => setActiveTab(row.targetTab)}
                          >
                            <Eye size={16} aria-hidden="true" />
                          </button>
                          <a
                            href={exportUrl(row.exportKind)}
                            className="rpt-icon-btn"
                            title={`Unduh ${row.name} (CSV)`}
                            aria-label={`Unduh ${row.name} (CSV)`}
                          >
                            <Download size={16} aria-hidden="true" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* TAB 2: KONTRAK */}
      {activeTab === 'kontrak' && (
        <section className="company-card rpt-card" aria-label="Rekap kontrak kemitraan">
          <div className="company-card-heading">
            <div className="company-card-heading-left">
              <FileText size={22} aria-hidden="true" />
              <div className="min-w-0">
                <h2>Rekap Kontrak Kemitraan</h2>
                <p>
                  {filteredContracts.length} kontrak tercatat untuk{' '}
                  {selectedScopeLabel} ({selectedPeriodLabel}).
                </p>
              </div>
            </div>
            <a href={exportUrl('contracts')} className="rpt-inline-export">
              <Download size={15} aria-hidden="true" />
              Unduh CSV
            </a>
          </div>

          {!filteredContracts.length ? (
            <p className="rpt-empty">
              Tidak ada kontrak pada filter periode dan lahan yang dipilih.
            </p>
          ) : (
            <div className="rpt-table-wrap">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Kode Kontrak</th>
                    <th>Petani & Lahan</th>
                    <th>Komoditas</th>
                    <th>Modal Virtual</th>
                    <th>Estimasi Panen</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContracts.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          href={`${root}/contracts/${item.id}`}
                          className="text-link font-semibold"
                        >
                          {item.number}
                        </Link>
                      </td>
                      <td>
                        <strong>{item.farmerName}</strong>
                        <small className="block text-[#516372]">
                          {item.farmName} · {numberFormatter.format(item.farmArea)}{' '}
                          Ha
                        </small>
                      </td>
                      <td>
                        {item.crop}
                        {item.variety ? ` (${item.variety})` : ''}
                      </td>
                      <td className="tabular-nums font-semibold">
                        {formatIdr(item.budget)}
                      </td>
                      <td className="tabular-nums">
                        {formatShortDate(item.harvest)}
                      </td>
                      <td>
                        <span
                          className={`rpt-pill rpt-pill-${statusTone(item.status)}`}
                        >
                          {statusLabel(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 3: PENGGUNAAN MODAL */}
      {activeTab === 'modal' && (
        <section className="company-card rpt-card" aria-label="Laporan penggunaan modal">
          <div className="company-card-heading">
            <div className="company-card-heading-left">
              <Coins size={22} aria-hidden="true" />
              <div className="min-w-0">
                <h2>Realisasi Modal Virtual (Escrow Guard)</h2>
                <p>
                  Total {formatIdr(capital.total)} · Tersalurkan{' '}
                  {formatIdr(capital.disbursed)} ({capital.disbursedPct}%) ·
                  Dicadangkan {formatIdr(capital.reserved)}.
                </p>
              </div>
            </div>
            <a href={exportUrl('escrow')} className="rpt-inline-export">
              <Download size={15} aria-hidden="true" />
              Unduh CSV
            </a>
          </div>

          {!filteredContracts.length ? (
            <p className="rpt-empty">
              Belum ada rekening modal virtual pada filter yang dipilih.
            </p>
          ) : (
            <div className="rpt-table-wrap">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Kontrak</th>
                    <th>Lahan</th>
                    <th>Total Modal</th>
                    <th>Tersalurkan</th>
                    <th>Dicadangkan</th>
                    <th>Tersedia</th>
                    <th>Realisasi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContracts.map((item) => {
                    const pct =
                      item.escrowTotal > 0
                        ? Math.round(
                            (item.escrowDisbursed / item.escrowTotal) * 100,
                          )
                        : 0;
                    return (
                      <tr key={item.id}>
                        <td>
                          <Link
                            href={`${root}/contracts/${item.id}`}
                            className="text-link font-semibold"
                          >
                            {item.number}
                          </Link>
                        </td>
                        <td>{item.farmName}</td>
                        <td className="tabular-nums">
                          {formatIdr(item.escrowTotal)}
                        </td>
                        <td className="tabular-nums font-semibold text-[#157a2e]">
                          {formatIdr(item.escrowDisbursed)}
                        </td>
                        <td className="tabular-nums">
                          {formatIdr(item.escrowReserved)}
                        </td>
                        <td className="tabular-nums">
                          {formatIdr(item.escrowAvailable)}
                        </td>
                        <td className="tabular-nums">
                          <span className="rpt-pill rpt-pill-green">{pct}%</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 4: OPERASIONAL */}
      {activeTab === 'operasional' && (
        <div className="min-w-0 space-y-4">
          <section className="company-card rpt-card" aria-label="Laporan budidaya kebun">
            <div className="company-card-heading">
              <div className="company-card-heading-left">
                <Sprout size={22} aria-hidden="true" />
                <div className="min-w-0">
                  <h2>Laporan Progress Budidaya</h2>
                  <p>{filteredReports.length} laporan lapangan tercatat.</p>
                </div>
              </div>
              <a href={exportUrl('cultivation')} className="rpt-inline-export">
                <Download size={15} aria-hidden="true" />
                Unduh CSV
              </a>
            </div>

            {!filteredReports.length ? (
              <p className="rpt-empty">
                Belum ada laporan budidaya pada periode/lahan yang dipilih.
              </p>
            ) : (
              <div className="rpt-table-wrap">
                <table className="rpt-table">
                  <thead>
                    <tr>
                      <th>Kontrak</th>
                      <th>Lahan & Komoditas</th>
                      <th>Fase</th>
                      <th>Risiko</th>
                      <th>Status</th>
                      <th>Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.slice(0, 30).map((rep) => (
                      <tr key={rep.id}>
                        <td className="font-semibold">{rep.contractNumber}</td>
                        <td>
                          <strong>{rep.farmName}</strong>
                          <small className="block text-[#516372]">
                            {rep.crop}
                          </small>
                        </td>
                        <td>{rep.stage}</td>
                        <td>{rep.risk}</td>
                        <td>
                          <span
                            className={`rpt-pill rpt-pill-${statusTone(rep.status)}`}
                          >
                            {statusLabel(rep.status)}
                          </span>
                        </td>
                        <td className="tabular-nums">
                          {formatDateTime(rep.createdAt)} WIB
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="company-card rpt-card" aria-label="Laporan pengadaan sarana">
            <div className="company-card-heading">
              <div className="company-card-heading-left">
                <Package size={22} aria-hidden="true" />
                <div className="min-w-0">
                  <h2>Transaksi Pengadaan Sarana</h2>
                  <p>{filteredProcurements.length} pengadaan tercatat.</p>
                </div>
              </div>
              <a href={exportUrl('procurement')} className="rpt-inline-export">
                <Download size={15} aria-hidden="true" />
                Unduh CSV
              </a>
            </div>

            {!filteredProcurements.length ? (
              <p className="rpt-empty">
                Belum ada transaksi pengadaan pada filter yang dipilih.
              </p>
            ) : (
              <div className="rpt-table-wrap">
                <table className="rpt-table">
                  <thead>
                    <tr>
                      <th>Kontrak</th>
                      <th>Kebutuhan & Kios</th>
                      <th>Nilai</th>
                      <th>Status</th>
                      <th>Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProcurements.slice(0, 30).map((proc) => (
                      <tr key={proc.id}>
                        <td className="font-semibold">{proc.contractNumber}</td>
                        <td>
                          <strong>{proc.itemName}</strong>
                          <small className="block text-[#516372]">
                            {proc.supplierName} · {proc.farmName}
                          </small>
                        </td>
                        <td className="tabular-nums font-semibold">
                          {formatIdr(proc.total)}
                        </td>
                        <td>
                          <span
                            className={`rpt-pill rpt-pill-${statusTone(proc.status)}`}
                          >
                            {statusLabel(proc.status)}
                          </span>
                        </td>
                        <td className="tabular-nums">
                          {formatDateTime(proc.createdAt)} WIB
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 5: HASIL PANEN */}
      {activeTab === 'panen' && (
        <section className="company-card rpt-card" aria-label="Target dan hasil panen">
          <div className="company-card-heading">
            <div className="company-card-heading-left">
              <ShoppingBasket size={22} aria-hidden="true" />
              <div className="min-w-0">
                <h2>Target & Estimasi Hasil Panen</h2>
                <p>
                  Akumulasi target {harvestStats.primary} dari{' '}
                  {activeContracts.length || filteredContracts.length} kontrak.
                </p>
              </div>
            </div>
            <a href={exportUrl('harvest')} className="rpt-inline-export">
              <Download size={15} aria-hidden="true" />
              Unduh CSV
            </a>
          </div>

          {!filteredContracts.length ? (
            <p className="rpt-empty">
              Belum ada data target panen pada filter yang dipilih.
            </p>
          ) : (
            <div className="rpt-table-wrap">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Kontrak</th>
                    <th>Lahan & Petani</th>
                    <th>Komoditas</th>
                    <th>Luas</th>
                    <th>Target Panen</th>
                    <th>Jadwal Panen</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContracts.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <Link
                          href={`${root}/contracts/${item.id}`}
                          className="text-link font-semibold"
                        >
                          {item.number}
                        </Link>
                      </td>
                      <td>
                        <strong>{item.farmName}</strong>
                        <small className="block text-[#516372]">
                          {item.farmerName}
                        </small>
                      </td>
                      <td>
                        {item.crop}
                        {item.variety ? ` · ${item.variety}` : ''}
                      </td>
                      <td className="tabular-nums">
                        {numberFormatter.format(item.farmArea)} Ha
                      </td>
                      <td className="tabular-nums font-semibold">
                        {numberFormatter.format(item.target)} {item.unit}
                      </td>
                      <td className="tabular-nums">
                        {formatShortDate(item.harvest)}
                      </td>
                      <td>
                        <span
                          className={`rpt-pill rpt-pill-${statusTone(item.status)}`}
                        >
                          {statusLabel(item.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* TAB 6: AUDIT & AKTIVITAS */}
      {activeTab === 'audit' && (
        <section className="company-card rpt-card" aria-label="Audit dan aktivitas sistem">
          <div className="company-card-heading">
            <div className="company-card-heading-left">
              <Activity size={22} aria-hidden="true" />
              <div className="min-w-0">
                <h2>Log Audit & Aktivitas Sistem</h2>
                <p>
                  {filteredAudit.length} log audit · {filteredAgentRuns.length}{' '}
                  eksekusi Agentic AI tercatat.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={exportUrl('audit')} className="rpt-inline-export">
                <Download size={15} aria-hidden="true" />
                Audit CSV
              </a>
              <a href={exportUrl('ai')} className="rpt-inline-export">
                <Download size={15} aria-hidden="true" />
                AI CSV
              </a>
            </div>
          </div>

          {!filteredAudit.length ? (
            <p className="rpt-empty">
              Belum ada catatan audit pada periode yang dipilih.
            </p>
          ) : (
            <div className="rpt-table-wrap">
              <table className="rpt-table">
                <thead>
                  <tr>
                    <th>Aktivitas</th>
                    <th>Kategori</th>
                    <th>Aktor</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAudit.map((entry) => {
                    const meta = describeAuditAction(entry.action);
                    return (
                      <tr key={entry.id}>
                        <td className="font-semibold text-[#101719]">
                          {meta.title}
                        </td>
                        <td>
                          <span
                            className={`company-status company-status-${meta.tone}`}
                          >
                            {meta.category}
                          </span>
                        </td>
                        <td className="font-medium">{entry.actorName}</td>
                        <td className="tabular-nums">
                          {formatDateTime(entry.createdAt)} WIB
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
