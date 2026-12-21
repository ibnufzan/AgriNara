'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Download,
  FileText,
  Leaf,
  Package,
  Sparkles,
  UsersRound,
  Wallet,
} from 'lucide-react';

type ReportType =
  | 'summary'
  | 'contracts'
  | 'cultivation'
  | 'escrow'
  | 'procurement'
  | 'performance'
  | 'ai';

export function CompanyReportsClient({
  companyId,
  counts,
  periods,
}: {
  companyId: string;
  counts: {
    contracts: number;
    reports: number;
    escrow: number;
    procurements: number;
    officers: number;
    farmers: number;
    agentRuns: number;
  };
  periods: Array<{ value: string; label: string }>;
}) {
  const [selectedType, setSelectedType] = useState<ReportType>('summary');
  const [period, setPeriod] = useState(periods[0]?.value ?? 'all');

  const root = `/company/${companyId}`;
  const downloadUrl = (type: ReportType) =>
    `/api/v1/companies/current/report-summary?companyId=${companyId}&type=${type}`;

  const cards = [
    {
      type: 'contracts' as const,
      title: 'Laporan Kontrak',
      description: 'Rekap kontrak dan status',
      countLabel: `${counts.contracts} kontrak`,
      href: `${root}/contracts`,
      icon: FileText,
      tone: 'green',
    },
    {
      type: 'cultivation' as const,
      title: 'Laporan Budidaya',
      description: 'Perkembangan lahan & fase',
      countLabel: `${counts.reports} laporan`,
      href: `${root}/operations?view=monitoring`,
      icon: Leaf,
      tone: 'green',
    },
    {
      type: 'escrow' as const,
      title: 'Laporan Modal',
      description: 'Penggunaan modal & escrow',
      countLabel: `${counts.escrow} rekening`,
      href: `${root}/escrow`,
      icon: Wallet,
      tone: 'amber',
    },
    {
      type: 'procurement' as const,
      title: 'Laporan Pengadaan',
      description: 'Transaksi pengadaan sarana',
      countLabel: `${counts.procurements} pengadaan`,
      href: `${root}/operations?view=procurement`,
      icon: Package,
      tone: 'amber',
    },
    {
      type: 'performance' as const,
      title: 'Laporan Kinerja',
      description: 'Kinerja petani & petugas',
      countLabel: `${counts.farmers} petani · ${counts.officers} petugas`,
      href: `${root}/partners?view=officers`,
      icon: UsersRound,
      tone: 'blue',
    },
    {
      type: 'ai' as const,
      title: 'Laporan Aktivitas AI',
      description: 'Rekap eksekusi dan rekomendasi AI',
      countLabel: `${counts.agentRuns} eksekusi`,
      href: `${root}/activity`,
      icon: Sparkles,
      tone: 'violet',
    },
  ];

  const visibleCards =
    selectedType === 'summary'
      ? cards
      : cards.filter((card) => card.type === selectedType);

  return (
    <>
      {/* Filter & Download Bar matching Screen #10 */}
      <section className="panel">
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-[200px] flex-1 text-xs font-semibold text-[#3b4a58]">
            Jenis Laporan
            <select
              value={selectedType}
              onChange={(event) =>
                setSelectedType(event.target.value as ReportType)
              }
              className="!min-h-[42px] text-sm font-medium text-[#101719]"
            >
              <option value="summary">Semua Laporan (Ringkasan)</option>
              <option value="contracts">Laporan Kontrak</option>
              <option value="cultivation">Laporan Budidaya</option>
              <option value="escrow">Laporan Modal</option>
              <option value="procurement">Laporan Pengadaan</option>
              <option value="performance">Laporan Kinerja</option>
              <option value="ai">Laporan Aktivitas AI</option>
            </select>
          </label>

          <label className="min-w-[180px] flex-1 text-xs font-semibold text-[#3b4a58]">
            Periode
            <select
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
              className="!min-h-[42px] text-sm font-medium text-[#101719]"
            >
              {periods.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <a className="primary shrink-0" href={downloadUrl(selectedType)}>
            <Download size={17} aria-hidden="true" />
            Unduh
          </a>
        </div>
      </section>

      {/* 3x2 Report Grid matching Screen #10 */}
      <div className="company-widgets">
        {visibleCards.map(
          ({ type, title, description, countLabel, href, icon: Icon, tone }) => (
            <article
              key={type}
              className={`company-report-card tone-${tone}`}
            >
              <div className="flex items-start gap-3.5">
                <span className="company-metric-icon shrink-0">
                  <Icon size={22} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="!text-base">{title}</h2>
                  <p className="mt-0.5 text-xs text-[#3b4a58]">{description}</p>
                  <span className="mt-2 inline-block rounded-full bg-[#f4f8f6] px-2.5 py-0.5 text-[11px] font-semibold text-[#3b4a58] tabular-nums">
                    {countLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#edf3ef] pt-3 text-xs">
                <a
                  href={downloadUrl(type)}
                  className="text-link inline-flex items-center gap-1"
                >
                  Unduh CSV
                  <ArrowRight size={14} aria-hidden="true" />
                </a>
                <Link
                  href={href}
                  className="font-semibold text-[#3b4a58] hover:text-[#08752a]"
                >
                  Buka modul
                </Link>
              </div>
            </article>
          ),
        )}
      </div>
    </>
  );
}
