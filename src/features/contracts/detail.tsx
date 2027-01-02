import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CalendarDays,
  ChevronDown,
  FileText,
  History,
  MapPin,
  Pencil,
  Sprout,
  UserRound,
  Wallet,
} from 'lucide-react';
import { z } from 'zod';
import { ProcurementForm } from '@/features/operations/procurement-form';
import { ReportsPanel } from '@/features/operations/report-panel';
import { TradePanel } from '@/features/operations/trade-panel';
import { detail, parcels, type Scope } from '@/server/repositories/contracts';
import {
  actionNames,
  dateLabel,
  money,
  statusNames,
  transitions,
  type Action,
} from './model';
import { Submit, DraftForm, MaterialFields } from './form';

export async function ContractDetail({
  scope,
  id,
  back,
}: {
  scope: Scope;
  id: string;
  back: string;
}) {
  if (!z.uuid().safeParse(id).success) notFound();
  const item = await detail(scope, id);
  if (!item) notFound();
  const { contract: c, plan, balance, events, changes } = item;
  const admin = scope.role === 'admin';
  const farmer = scope.role === 'farmer';
  const query =
    '?role=' +
    scope.role +
    (scope.companyId ? '&companyId=' + scope.companyId : '');
  const url = '/api/v1/contracts/' + id + '/';
  const change = changes[0];
  const pending = change && !change.appliedAt && !change.rejectedAt;
  const active = c.status === 'ACTIVE';
  const actions = (Object.keys(transitions[c.status] ?? {}) as Action[]).filter(
    (action) => {
      if (action === 'accept' || action === 'reject') return farmer;
      if (action === 'complete') return admin && c.verifiedBy && !pending;
      return admin;
    },
  );

  const infoRows = [
    ['Perusahaan Mitra', c.company],
    ['Petani Mitra', c.farmer],
    ['Lahan & Luas', `${c.farm} · ${Number(c.area).toLocaleString('id-ID')} Ha`],
    ['Alamat Lahan', c.address],
    ['Petugas Pendamping', c.officer ?? 'Belum ditugaskan'],
    ['Varietas', c.variety || '—'],
    ['Periode Tanam', `${dateLabel(c.start)} – ${dateLabel(c.harvest)}`],
    ['Target Panen', `${Number(c.target).toLocaleString('id-ID')} ${c.unit}`],
    [
      'Hasil Panen',
      c.actualYield === null
        ? 'Belum dilaporkan'
        : `${Number(c.actualYield).toLocaleString('id-ID')} ${c.unit}` +
          (c.verifiedBy ? ' · Terverifikasi' : ' · Menunggu verifikasi'),
    ],
    ['Ketentuan Penyerahan', c.terms.delivery],
    ['Ketentuan Harga', c.terms.price],
    ['Rencana Budidaya', `${plan.name} · ${plan.activities}`],
    [
      'Validasi Rencana',
      `${plan.validator} · ${dateLabel(plan.validatedAt)} · ${plan.source}`,
    ],
  ];

  const backLabel = back.includes('/farmers')
    ? 'Kembali ke Petani Binaan'
    : 'Kembali ke Daftar Kontrak';

  const balanceTotal = balance
    ? Number(balance.available) +
      Number(balance.reserved) +
      Number(balance.disbursed) +
      Number(balance.returned)
    : 0;
  const disbursedPct =
    balance && balanceTotal > 0
      ? Math.min(
          100,
          Math.round(
            ((Number(balance.disbursed) + Number(balance.reserved)) /
              balanceTotal) *
              100,
          ),
        )
      : 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={back}
          className="secondary inline-flex min-h-[40px] items-center gap-2 rounded-xl! px-3.5 py-2 text-xs font-semibold hover:no-underline"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#dce5f0] bg-white px-3 py-1 text-xs font-semibold text-[#3b4a58] tabular-nums">
            {c.number}
          </span>
          <span className={'tag ' + c.status}>{statusNames[c.status]}</span>
        </div>
      </div>

      <section className="panel mb-0!">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e8eff5] pb-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
              <Sprout size={22} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-[#101719]">
                {c.crop} · {c.farm}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3b4a58]">
                <span className="inline-flex items-center gap-1">
                  <UserRound size={13} aria-hidden="true" />
                  <span>{c.farmer}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={13} aria-hidden="true" />
                  <span>{c.address}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full rounded-xl border border-[#cce9d4] bg-[#f3fbf5] px-4 py-2.5 text-left sm:w-auto sm:text-right">
            <span className="block text-[11px] font-semibold text-[#3b4a58]">
              Alokasi Modal Virtual
            </span>
            <strong className="mt-0.5 block text-lg font-bold text-[#08752a] tabular-nums">
              {money(c.budget)}
            </strong>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#e3ebf3] bg-[#f8fbfd] px-3.5 py-2.5">
            <span className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#3b4a58]">
              <CalendarDays size={13} aria-hidden="true" />
              Periode Tanam
            </span>
            <strong className="mt-1 block text-xs font-bold text-[#101719] tabular-nums">
              {dateLabel(c.start)} – {dateLabel(c.harvest)}
            </strong>
          </div>
          <div className="rounded-xl border border-[#e3ebf3] bg-[#f8fbfd] px-3.5 py-2.5">
            <span className="block text-[11.5px] font-semibold text-[#3b4a58]">
              Luas &amp; Varietas
            </span>
            <strong className="mt-1 block text-xs font-bold text-[#101719] tabular-nums">
              {Number(c.area).toLocaleString('id-ID')} Ha ·{' '}
              {c.variety || 'Standar'}
            </strong>
          </div>
          <div className="rounded-xl border border-[#e3ebf3] bg-[#f8fbfd] px-3.5 py-2.5">
            <span className="block text-[11.5px] font-semibold text-[#3b4a58]">
              Target Produksi
            </span>
            <strong className="mt-1 block text-xs font-bold text-[#101719] tabular-nums">
              {Number(c.target).toLocaleString('id-ID')} {c.unit}
            </strong>
          </div>
        </div>

        <dl className="mt-5 grid gap-x-6 gap-y-3.5 border-t border-[#e8eff5] pt-4 sm:grid-cols-2">
          {infoRows.map(([title, value]) => (
            <div key={title} className="min-w-0">
              <dt className="mb-0.5! text-xs font-semibold text-[#3b4a58]">
                {title}
              </dt>
              <dd className="text-sm font-medium leading-relaxed text-[#101719] break-words">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        {actions.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-3 border-t border-[#e8eff5] pt-4">
            {actions.map((action) => (
              <Submit
                key={action}
                action={action}
                url={url + action + query}
                confirmText={
                  action === 'complete'
                    ? 'Konfirmasi penerimaan panen dan pengembalian sisa modal virtual?'
                    : actionNames[action] + '?'
                }
              />
            ))}
          </div>
        )}

        {farmer && active && !c.verifiedBy && (
          <div className="mt-5 border-t border-[#e8eff5] pt-4">
            <Submit action="harvest" url={url + 'harvest' + query}>
              <label className="my-2">
                Hasil panen ({c.unit})
                <input
                  type="number"
                  step="0.001"
                  min="0"
                  required
                  name="actualYield"
                  defaultValue={c.actualYield ?? ''}
                />
              </label>
            </Submit>
          </div>
        )}

        {scope.role === 'officer' &&
          active &&
          c.actualYield !== null &&
          !c.verifiedBy && (
            <div className="mt-5 border-t border-[#e8eff5] pt-4">
              <Submit
                action="verify"
                url={url + 'verify' + query}
                confirmText="Verifikasi hasil panen ini?"
              >
                <input type="hidden" name="actualYield" value={c.actualYield} />
              </Submit>
            </div>
          )}
      </section>

      {admin && c.status === 'DRAFT' && (
        <details className="panel group mb-0! overflow-hidden p-0!">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-[#101719] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <Pencil size={16} aria-hidden="true" className="text-[#08752a]" />
              <span>Ubah Draf Kontrak</span>
            </span>
            <ChevronDown
              size={17}
              aria-hidden="true"
              className="text-[#3b4a58] transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-[#e8eff5] p-5">
            <DraftForm
              companyId={c.companyId}
              options={await parcels(c.companyId)}
              item={item}
            />
          </div>
        </details>
      )}

      {balance && (
        <section className="panel mb-0!">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
                <Wallet size={18} aria-hidden="true" />
              </span>
              <div>
                <h2>Saldo Modal Virtual</h2>
                <p className="mt-0.5 text-xs text-[#3b4a58]">
                  Pengawasan alokasi, pencadangan, dan penyaluran modal
                  kemitraan.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-[#edf3ef] px-3 py-1 text-xs font-semibold text-[#3b4a58] tabular-nums">
              Terpakai {disbursedPct}%
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
            {(
              [
                [
                  'Tersedia',
                  balance.available,
                  'border-[#cce9d4] bg-[#f3fbf5] text-[#08752a]',
                ],
                [
                  'Dicadangkan',
                  balance.reserved,
                  'border-[#f5dfa6] bg-[#fffaf0] text-[#8a5300]',
                ],
                [
                  'Tersalurkan',
                  balance.disbursed,
                  'border-[#cce1f5] bg-[#f3f8fd] text-[#0061a8]',
                ],
                [
                  'Dikembalikan',
                  balance.returned,
                  'border-[#dce5f0] bg-[#f8fbfd] text-[#3b4a58]',
                ],
              ] as const
            ).map(([label, value, toneClass]) => (
              <div
                key={label}
                className={`rounded-xl border px-3 py-2.5 sm:px-4 sm:py-3 ${toneClass}`}
              >
                <span className="block text-[11.5px] font-semibold opacity-85 sm:text-xs">
                  {label}
                </span>
                <strong className="mt-1 block text-sm font-bold text-[#101719] tabular-nums sm:text-lg">
                  {money(value)}
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {admin && active && !pending && (
        <details className="panel group mb-0! overflow-hidden p-0!">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold text-[#101719] [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <FileText
                size={16}
                aria-hidden="true"
                className="text-[#08752a]"
              />
              <span>Ajukan Perubahan Kontrak (Adendum)</span>
            </span>
            <ChevronDown
              size={17}
              aria-hidden="true"
              className="text-[#3b4a58] transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="border-t border-[#e8eff5] p-5">
            <Submit url={url + 'amendments' + query} action="amendments">
              <div className="fields">
                <MaterialFields item={item} />
                <label className="wide">
                  Alasan perubahan
                  <textarea name="reason" required maxLength={1000} />
                </label>
              </div>
            </Submit>
          </div>
        </details>
      )}

      {changes.map((a) => (
        <section className="panel mb-0!" key={a.id}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2>Perubahan Kontrak v{a.version}</h2>
            <span
              className={
                'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ' +
                (a.appliedAt
                  ? 'bg-[#def8e2] text-[#08752a]'
                  : a.rejectedAt
                    ? 'bg-[#fee2e2] text-[#9e351c]'
                    : a.acceptedAt
                      ? 'bg-[#dfedfc] text-[#0061a8]'
                      : 'bg-[#fff1d4] text-[#8a5300]')
              }
            >
              {a.appliedAt
                ? 'Diterapkan'
                : a.rejectedAt
                  ? 'Ditolak'
                  : a.acceptedAt
                    ? 'Disetujui Petani'
                    : 'Menunggu Petani'}
            </span>
          </div>
          <p className="mt-2 rounded-xl border border-[#e3ebf3] bg-[#f8fbfd] px-3.5 py-2.5 text-sm text-[#3b4a58]">
            {a.reason}
          </p>
          <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
            <div>
              <dt className="mb-0.5! font-semibold text-[#3b4a58]">
                Target &amp; Modal
              </dt>
              <dd className="font-semibold text-[#101719] tabular-nums">
                {a.changes.target} {c.unit} · {money(a.changes.budget)}
              </dd>
            </div>
            <div>
              <dt className="mb-0.5! font-semibold text-[#3b4a58]">
                Penyerahan
              </dt>
              <dd className="text-[#101719]">{a.changes.delivery}</dd>
            </div>
            <div>
              <dt className="mb-0.5! font-semibold text-[#3b4a58]">Harga</dt>
              <dd className="text-[#101719]">{a.changes.price}</dd>
            </div>
          </dl>
          {active && pending && a.id === change.id && (
            <div className="mt-4 flex flex-wrap gap-3 border-t border-[#e8eff5] pt-4">
              {(farmer && !a.acceptedAt
                ? ['accept', 'reject']
                : admin && a.acceptedAt
                  ? ['apply']
                  : []
              ).map((op) => (
                <Submit
                  key={op}
                  url={'/api/v1/contract-amendments/' + a.id + '/' + op + query}
                  action={
                    op === 'apply'
                      ? 'apply'
                      : op === 'accept'
                        ? 'accept-amendment'
                        : 'reject-amendment'
                  }
                  confirmText="Konfirmasi keputusan ini?"
                />
              ))}
            </div>
          )}
        </section>
      ))}

      <Suspense
        fallback={
          <section className="panel mb-0!">
            <p className="text-sm text-[#3b4a58]">Memuat laporan kebun...</p>
          </section>
        }
      >
        <ReportsPanel scope={scope} contractId={id} active={active} />
      </Suspense>

      {scope.role === 'officer' && active && (
        <Suspense
          fallback={
            <section className="panel mb-0!">
              <p className="text-sm text-[#3b4a58]">
                Memuat form pengadaan...
              </p>
            </section>
          }
        >
          <ProcurementForm scope={scope} contractId={id} />
        </Suspense>
      )}

      <Suspense
        fallback={
          <section className="panel mb-0!">
            <p className="text-sm text-[#3b4a58]">Memuat data pengadaan...</p>
          </section>
        }
      >
        <TradePanel scope={scope} contractId={id} />
      </Suspense>

      <section className="panel mb-0!">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
            <History size={18} aria-hidden="true" />
          </span>
          <div>
            <h2>Riwayat Kontrak</h2>
            <p className="mt-0.5 text-xs text-[#3b4a58]">
              Jejak perubahan status dan persetujuan kontrak kemitraan.
            </p>
          </div>
        </div>

        {!events.length ? (
          <p className="mt-4 text-sm text-[#3b4a58]">
            Belum ada riwayat aktivitas kontrak.
          </p>
        ) : (
          <ol className="relative ml-2.5 mt-4 space-y-4 border-l-2 border-[#cce9d4] py-1 pl-6">
            {events.map((e, index) => (
              <li
                key={index}
                className="relative flex flex-wrap items-baseline justify-between gap-2"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-[#16a34a] ring-4 ring-[#edf9f0]"
                />
                <div className="min-w-0">
                  <strong className="block text-sm font-semibold text-[#101719]">
                    {actionNames[e.action as Action] ?? e.action}
                  </strong>
                  <span className="text-xs text-[#3b4a58]">
                    Oleh {e.actor}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#08752a] tabular-nums">
                  {dateLabel(e.date)}
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
