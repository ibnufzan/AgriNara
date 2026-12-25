import Link from 'next/link';
import { Suspense } from 'react';
import { ProcurementForm } from '@/features/operations/procurement-form';
import { ReportsPanel } from '@/features/operations/report-panel';
import { TradePanel } from '@/features/operations/trade-panel';
import { notFound } from 'next/navigation';
import { z } from 'zod';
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
  const rows = [
    ['Perusahaan', c.company],
    ['Petani', c.farmer],
    ['Lahan', c.farm + ' · ' + c.area + ' ha'],
    ['Alamat', c.address],
    ['Petugas utama', c.officer ?? 'Belum ditugaskan'],
    ['Varietas', c.variety || '—'],
    ['Periode', dateLabel(c.start) + ' – ' + dateLabel(c.harvest)],
    ['Target', c.target + ' ' + c.unit],
    ['Modal virtual', money(c.budget)],
    [
      'Hasil panen',
      c.actualYield === null
        ? 'Belum dilaporkan'
        : c.actualYield +
          ' ' +
          c.unit +
          (c.verifiedBy ? ' · Terverifikasi' : ' · Menunggu verifikasi'),
    ],
    ['Penyerahan', c.terms.delivery],
    ['Harga', c.terms.price],
    ['Rencana budidaya', plan.name + ' · ' + plan.activities],
    [
      'Validasi',
      plan.validator +
        ' · ' +
        dateLabel(plan.validatedAt) +
        ' · ' +
        plan.source,
    ],
  ];
  return (
    <>
      <div className="title">
        <div>
          <Link href={back}>Kontrak tani</Link> / {c.number}
          <h1>{c.crop}</h1>
        </div>
        <span className={'tag ' + c.status}>{statusNames[c.status]}</span>
      </div>
      <section className="panel">
        <dl className="fields">
          {rows.map(([title, value]) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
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
        {farmer && active && !c.verifiedBy && (
          <Submit action="harvest" url={url + 'harvest' + query}>
            <label className="my-4">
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
        )}
        {scope.role === 'officer' &&
          active &&
          c.actualYield !== null &&
          !c.verifiedBy && (
            <Submit
              action="verify"
              url={url + 'verify' + query}
              confirmText="Verifikasi hasil panen ini?"
            >
              <input type="hidden" name="actualYield" value={c.actualYield} />
            </Submit>
          )}
      </section>
      {admin && c.status === 'DRAFT' && (
        <details>
          <summary className="mb-4 cursor-pointer font-semibold">
            Ubah draf
          </summary>
          <DraftForm
            companyId={c.companyId}
            options={await parcels(c.companyId)}
            item={item}
          />
        </details>
      )}
      {balance && (
        <section className="panel">
          <h2>Saldo virtual</h2>
          <dl className="fields">
            {[
              ['Tersedia', balance.available],
              ['Dicadangkan', balance.reserved],
              ['Tersalurkan', balance.disbursed],
              ['Dikembalikan', balance.returned],
            ].map(([label, value]) => (
              <div key={String(label)}>
                <dt>{label}</dt>
                <dd>{money(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {admin && active && !pending && (
        <details className="panel">
          <summary className="cursor-pointer font-semibold">
            Ajukan perubahan kontrak
          </summary>
          <Submit url={url + 'amendments' + query} action="amendments">
            <div className="fields">
              <MaterialFields item={item} />
              <label className="wide">
                Alasan
                <textarea name="reason" required maxLength={1000} />
              </label>
            </div>
          </Submit>
        </details>
      )}
      {changes.map((a) => (
        <section className="panel" key={a.id}>
          <h2>
            Perubahan {a.version} ·{' '}
            {a.appliedAt
              ? 'Diterapkan'
              : a.rejectedAt
                ? 'Ditolak'
                : a.acceptedAt
                  ? 'Disetujui'
                  : 'Menunggu petani'}
          </h2>
          <p className="hint">{a.reason}</p>
          <p>
            {a.changes.target} {c.unit} · {money(a.changes.budget)}
          </p>
          <p>Penyerahan · {a.changes.delivery}</p>
          <p>Harga · {a.changes.price}</p>
          {active && pending && a.id === change.id && (
            <div className="mt-4 flex flex-wrap gap-3">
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
          <section className="panel">
            <p className="hint">Memuat laporan kebun...</p>
          </section>
        }
      >
        <ReportsPanel scope={scope} contractId={id} active={active} />
      </Suspense>
      {scope.role === 'officer' && active && (
        <Suspense
          fallback={
            <section className="panel">
              <p className="hint">Memuat form pengadaan...</p>
            </section>
          }
        >
          <ProcurementForm scope={scope} contractId={id} />
        </Suspense>
      )}
      <Suspense
        fallback={
          <section className="panel">
            <p className="hint">Memuat data pengadaan...</p>
          </section>
        }
      >
        <TradePanel scope={scope} contractId={id} />
      </Suspense>
      <section className="panel">
        <h2>Riwayat kontrak</h2>
        {events.map((e, index) => (
          <p className="pair" key={index}>
            <span>
              {actionNames[e.action as Action]} · {e.actor}
            </span>
            {dateLabel(e.date)}
          </p>
        ))}
      </section>
    </>
  );
}
