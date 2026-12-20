import Link from 'next/link';
import { dateLabel, money } from '@/features/contracts/model';
import { TradeStatusBadge } from '@/features/officer/badges';
import { officerContext } from '@/features/officer/data';
import { ApprovalDecisionForm } from '@/features/officer/decision-forms';
import { ProcurementForm } from '@/features/operations/procurement-form';
import { records } from '@/server/repositories/contracts';
import { tradeRows } from '@/server/services/procurement';

export default async function OfficerApprovalsPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const tab = (await searchParams).tab === 'decided' ? 'decided' : 'pending';

  const contractList = await records(scope);
  const allTrades = contractList.length ? await tradeRows(scope) : [];
  const pending = allTrades.filter(
    ({ request }) => request.status === 'PENDING_APPROVAL',
  );
  const decided = allTrades.filter(
    ({ request }) => request.status !== 'PENDING_APPROVAL',
  );
  const list = tab === 'pending' ? pending : decided;
  const activeContracts = contractList.filter((c) => c.status === 'ACTIVE');
  const root = '/officer/' + companyId + '/approvals';

  return (
    <>
      <div className="title">
        <div>
          <h1>Persetujuan pengadaan</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Pengadaan dan reservasi saldo virtual hanya dijalankan setelah
            persetujuan sah Anda (Human-in-the-Loop).
          </p>
        </div>
      </div>

      <div
        className="mb-5 inline-flex flex-wrap gap-1 rounded-xl border border-[#dfe7e1] bg-white p-1"
        role="tablist"
        aria-label="Filter status pengadaan"
      >
        <Link
          role="tab"
          aria-selected={tab === 'pending'}
          href={root + '?tab=pending'}
          className={
            'inline-flex min-h-[44px] items-center rounded-[10px] px-4 py-2 text-sm font-semibold hover:no-underline ' +
            (tab === 'pending'
              ? 'bg-[#e9f4e8] text-[#113e30]'
              : 'text-[#52685e] hover:bg-[#f5f8f5]')
          }
        >
          Menunggu persetujuan ({pending.length})
        </Link>
        <Link
          role="tab"
          aria-selected={tab === 'decided'}
          href={root + '?tab=decided'}
          className={
            'inline-flex min-h-[44px] items-center rounded-[10px] px-4 py-2 text-sm font-semibold hover:no-underline ' +
            (tab === 'decided'
              ? 'bg-[#e9f4e8] text-[#113e30]'
              : 'text-[#52685e] hover:bg-[#f5f8f5]')
          }
        >
          Diputuskan dan pesanan ({decided.length})
        </Link>
      </div>

      {!list.length ? (
        <section className="panel">
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              {tab === 'pending'
                ? 'Tidak ada pengadaan yang menunggu persetujuan.'
                : 'Belum ada riwayat pengadaan atau pesanan.'}
            </p>
            <p className="text-xs text-[#52685e]">
              {tab === 'pending'
                ? 'Ajukan kebutuhan manual di bawah jika ada laporan kebun yang sudah terverifikasi.'
                : 'Pengadaan yang sudah disetujui, diminta revisi, atau ditolak akan tampil di sini.'}
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {list.map(({ request, order, supplier, number }) => {
            const displayStatus = order?.status ?? request.status;
            return (
              <article key={request.id} className="panel">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dfe7e1] pb-4">
                  <div>
                    <h2>
                      {number} · {supplier}
                    </h2>
                    <small className="mt-1">
                      Diajukan {dateLabel(request.createdAt)} · Versi{' '}
                      {request.version.slice(0, 8)}
                    </small>
                  </div>
                  <TradeStatusBadge status={displayStatus} />
                </div>

                <dl className="fields my-4">
                  <div>
                    <dt>Total estimasi biaya (virtual)</dt>
                    <dd className="text-xl font-semibold text-[#113e30] tabular-nums">
                      {money(request.total)}
                    </dd>
                  </div>
                  <div>
                    <dt>Kios mitra</dt>
                    <dd>{supplier}</dd>
                  </div>
                </dl>

                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Produk</th>
                        <th>Jumlah</th>
                        <th>Harga satuan</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {request.items.map((item) => (
                        <tr key={item.productId}>
                          <td>{item.name ?? 'Produk'}</td>
                          <td className="tabular-nums">
                            {item.quantity} {item.unit ?? ''}
                          </td>
                          <td className="tabular-nums">
                            {money(item.unitPrice)}
                          </td>
                          <td className="tabular-nums">
                            {money(
                              BigInt(item.unitPrice) * BigInt(item.quantity),
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4">
                  <h3 className="text-xs font-semibold text-[#52685e]">
                    Alasan kebutuhan
                  </h3>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-[#113e30]">
                    {request.rationale}
                  </p>
                </div>

                {request.status === 'PENDING_APPROVAL' && (
                  <ApprovalDecisionForm
                    requestId={request.id}
                    version={request.version}
                    companyId={companyId}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}

      {activeContracts.length > 0 && (
        <details className="panel">
          <summary className="min-h-[44px] cursor-pointer py-2 font-semibold text-[#113e30]">
            Ajukan pengadaan manual untuk kontrak aktif
          </summary>
          <div className="mt-4 space-y-5">
            {activeContracts.map((contract) => (
              <div key={contract.id} className="border-t border-[#dfe7e1] pt-4">
                <p className="mb-2 text-xs font-semibold text-[#52685e]">
                  {contract.number} · {contract.farmer} ({contract.farm})
                </p>
                <ProcurementForm scope={scope} contractId={contract.id} />
              </div>
            ))}
          </div>
        </details>
      )}
    </>
  );
}
