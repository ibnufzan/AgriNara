import Link from 'next/link';
import {
  CalendarDays,
  CheckCircle2,
  FileText,
  Handshake,
  Leaf,
  MapPin,
  Maximize2,
  Sprout,
  Target,
  Wallet,
} from 'lucide-react';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import {
  ContractDecisionButtons,
  HarvestReportForm,
} from '@/features/farmer/actions';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';

type ContractTab = 'detail' | 'terms' | 'docs';

export default async function FarmerContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ contract?: string; tab?: string }>;
}) {
  const { scope } = await farmerContext();
  const { contracts, planRows, contractProgress } =
    await farmerDashboardData(scope);

  const params = await searchParams;
  const rawTab = params.tab;
  const activeTab: ContractTab =
    rawTab === 'terms' || rawTab === 'docs' ? rawTab : 'detail';

  const selected =
    contracts.find((c) => c.id === params.contract) ??
    contracts.find((c) => c.status === 'ACTIVE') ??
    contracts[0] ??
    null;

  const root = '/farmer/dashboard/contracts';
  const progress = selected ? contractProgress.get(selected.id) : null;
  const selectedPlan = selected
    ? planRows.find((p) => p.plan.contractId === selected.id)
    : null;

  const tabHref = (tab: ContractTab) => {
    const query = new URLSearchParams();
    if (selected) query.set('contract', selected.id);
    if (tab !== 'detail') query.set('tab', tab);
    const qs = query.toString();
    return qs ? `${root}?${qs}` : root;
  };

  return (
    <>
      <div className="title">
        <div>
          <h1>Kontrak Kemitraan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Informasi kontrak kerja sama budidaya Anda dengan AgriNara.
          </p>
        </div>

        {contracts.length > 1 && selected && (
          <div className="flex flex-wrap gap-2">
            {contracts.map((item) => {
              const isCurrent = item.id === selected.id;
              return (
                <Link
                  key={item.id}
                  href={`${root}?contract=${item.id}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={
                    'inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold hover:no-underline ' +
                    (isCurrent
                      ? 'border-[#118c27] bg-gradient-to-r from-[#28a141] to-[#118c27] text-white'
                      : 'border-[#dce5f0] bg-white text-[#101719] hover:bg-[#edf9f0]')
                  }
                >
                  <span>#{item.number}</span>
                  <span
                    className={
                      'rounded-full px-1.5 py-0.5 text-[11px] ' +
                      (isCurrent
                        ? 'bg-white/20 text-white'
                        : 'bg-[#eef2f7] text-[#3b4a58]')
                    }
                  >
                    {item.crop}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {!selected ? (
        <section className="panel">
          <div className="empty">
            <FileText size={28} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-medium text-[#101719]">
              Belum ada kontrak kemitraan.
            </p>
            <small className="text-[#3b4a58]">
              Kontrak akan tampil di sini setelah admin perusahaan mengirim
              kesepakatan kepada akun Anda.
            </small>
          </div>
        </section>
      ) : (
        <section className="panel">
          <div className="farmer-contract-hero">
            <svg
              className="farmer-contract-watermark"
              viewBox="0 0 88 104"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.2"
              aria-hidden="true"
            >
              <rect
                x="6"
                y="6"
                width="76"
                height="92"
                rx="12"
                fill="currentColor"
                fillOpacity="0.18"
              />
              <line x1="22" y1="30" x2="66" y2="30" strokeLinecap="round" />
              <line x1="22" y1="48" x2="66" y2="48" strokeLinecap="round" />
              <line x1="22" y1="66" x2="50" y2="66" strokeLinecap="round" />
              <circle cx="62" cy="76" r="9" />
            </svg>

            <div className="relative z-10 flex flex-wrap items-center gap-3">
              <span className={'tag ' + selected.status}>
                {statusNames[selected.status]}
              </span>
              <h2>Kontrak #{selected.number}</h2>
            </div>

            <div className="farmer-contract-meta">
              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <Leaf size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">
                    Komoditas
                  </small>
                  <strong className="mt-0.5 block text-sm font-bold text-[#101719]">
                    {selected.crop}
                  </strong>
                </div>
              </div>

              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <Maximize2 size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">
                    Luas Lahan
                  </small>
                  <strong className="mt-0.5 block text-sm font-bold text-[#101719] tabular-nums">
                    {Number(selected.area).toLocaleString('id-ID')} Ha
                  </strong>
                </div>
              </div>

              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <Sprout size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">
                    Fase Budidaya
                  </small>
                  <strong className="mt-0.5 block text-sm font-bold text-[#101719]">
                    {progress?.phaseLabel ?? 'Persiapan'}
                  </strong>
                </div>
              </div>

              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <CalendarDays size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">
                    Periode Kemitraan
                  </small>
                  <strong className="mt-0.5 block text-[13px] font-bold text-[#101719]">
                    {dateLabel(selected.start)} - {dateLabel(selected.harvest)}
                  </strong>
                </div>
              </div>

              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <Handshake size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">Skema</small>
                  <strong className="mt-0.5 block truncate text-sm font-bold text-[#101719]">
                    Kemitraan Modal Virtual
                  </strong>
                </div>
              </div>

              <div className="farmer-contract-meta-item">
                <span className="farmer-contract-meta-icon" aria-hidden="true">
                  <CheckCircle2 size={17} />
                </span>
                <div className="min-w-0">
                  <small className="block text-xs text-[#3b4a58]">Status</small>
                  <strong
                    className={
                      'mt-0.5 block text-sm font-bold ' +
                      (selected.status === 'ACTIVE'
                        ? 'text-[#08752a]'
                        : 'text-[#101719]')
                    }
                  >
                    {selected.status === 'ACTIVE'
                      ? 'Berjalan'
                      : statusNames[selected.status]}
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <div
            className="farmer-subtabs mt-2"
            role="tablist"
            aria-label="Sub menu kontrak kemitraan"
          >
            {[
              ['detail', 'Detail Kontrak'],
              ['terms', 'Hak & Kewajiban'],
              ['docs', 'Dokumen'],
            ].map(([key, label]) => {
              const isActive = activeTab === key;
              return (
                <Link
                  key={key}
                  role="tab"
                  aria-selected={isActive}
                  href={tabHref(key as ContractTab)}
                  className="farmer-subtab"
                >
                  {label}
                </Link>
              );
            })}
          </div>

          {activeTab === 'detail' && (
            <dl className="mt-2 divide-y divide-[#dce5f0] text-sm">
              <div className="grid gap-1 py-3.5 sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="flex items-center gap-2.5 font-semibold text-[#101719] !mb-0">
                  <CheckCircle2
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#08a630]"
                  />
                  <span>Tujuan</span>
                </dt>
                <dd className="text-[#101719]">
                  Kemitraan budidaya {selected.crop}
                  {selected.variety ? ` (${selected.variety})` : ''} bersama{' '}
                  {selected.company} dengan dukungan modal virtual, sarana
                  produksi, dan pendampingan petugas lapangan.
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="flex items-center gap-2.5 font-semibold text-[#101719] !mb-0">
                  <MapPin
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#08a630]"
                  />
                  <span>Lokasi Lahan</span>
                </dt>
                <dd className="text-[#101719]">
                  {selected.farm} ({selected.address})
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="flex items-center gap-2.5 font-semibold text-[#101719] !mb-0">
                  <Target
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#08a630]"
                  />
                  <span>Target Produksi</span>
                </dt>
                <dd className="font-semibold text-[#101719] tabular-nums">
                  {Number(selected.target).toLocaleString('id-ID')}{' '}
                  {selected.unit}
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="flex items-center gap-2.5 font-semibold text-[#101719] !mb-0">
                  <Wallet
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#08a630]"
                  />
                  <span>Skema Pembiayaan</span>
                </dt>
                <dd className="text-[#101719] tabular-nums">
                  Modal Virtual Escrow sebesar {money(selected.budget)} (sarana
                  produksi melalui voucher kios mitra)
                </dd>
              </div>
              <div className="grid gap-1 py-3.5 sm:grid-cols-[220px_minmax(0,1fr)]">
                <dt className="flex items-center gap-2.5 font-semibold text-[#101719] !mb-0">
                  <Handshake
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-[#08a630]"
                  />
                  <span>Petugas Pendamping</span>
                </dt>
                <dd className="text-[#101719]">
                  {selected.officer ?? 'Belum ditugaskan'}
                </dd>
              </div>
            </dl>
          )}

          {activeTab === 'terms' && (
            <div className="mt-4 space-y-4 text-sm text-[#101719]">
              <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4">
                <h3 className="text-sm font-semibold text-[#101719]">
                  Ketentuan Penyerahan Hasil Panen
                </h3>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#3b4a58]">
                  {selected.terms.delivery}
                </p>
              </div>
              <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4">
                <h3 className="text-sm font-semibold text-[#101719]">
                  Mekanisme Harga &amp; Pembayaran
                </h3>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#3b4a58]">
                  {selected.terms.price}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="mt-4 space-y-4 text-sm">
              {selectedPlan ? (
                <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-4">
                  <h3 className="text-sm font-semibold text-[#101719]">
                    Rencana Budidaya Tervalidasi: {selectedPlan.plan.name}
                  </h3>
                  <small className="mt-1 block text-[#3b4a58]">
                    Validator: {selectedPlan.plan.validator} · Tanggal validasi:{' '}
                    {dateLabel(selectedPlan.plan.validatedAt)} · Sumber:{' '}
                    {selectedPlan.plan.source}
                  </small>
                  <p className="mt-3 whitespace-pre-wrap text-sm text-[#101719]">
                    {selectedPlan.plan.activities}
                  </p>
                </div>
              ) : (
                <p className="text-sm text-[#3b4a58]">
                  Belum ada dokumen rencana budidaya terlampir pada kontrak ini.
                </p>
              )}
              <Link
                href={`/farmer/dashboard/contracts/${selected.id}`}
                className="secondary min-h-[44px] hover:no-underline"
              >
                Buka riwayat &amp; amandemen lengkap kontrak
              </Link>
            </div>
          )}

          {selected.status === 'PENDING_ACCEPTANCE' && (
            <ContractDecisionButtons contractId={selected.id} />
          )}

          {selected.status === 'ACTIVE' && selected.actualYield === null && (
            <HarvestReportForm
              contractId={selected.id}
              unit={selected.unit}
            />
          )}

          {selected.actualYield !== null && (
            <p className="mt-4 rounded-xl bg-[#def8e2] p-3.5 text-xs font-medium text-[#08752a]">
              Hasil panen dilaporkan:{' '}
              <strong className="tabular-nums">
                {Number(selected.actualYield).toLocaleString('id-ID')}{' '}
                {selected.unit}
              </strong>{' '}
              {selected.verifiedBy
                ? '· Sudah diverifikasi petugas.'
                : '· Menunggu verifikasi petugas.'}
            </p>
          )}
        </section>
      )}
    </>
  );
}
