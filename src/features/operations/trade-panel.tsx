import {
  ChevronDown,
  Package,
  Store,
  Ticket,
} from 'lucide-react';
import { tradeRows, type TradeScope } from '@/server/services/procurement';
import { money, dateLabel } from '@/features/contracts/model';
import { ApprovalDecisionForm } from '@/features/officer/decision-forms';
import { OperationForm } from './form';
import { Input } from './fields';

const STATUS_META: Record<string, { label: string; pill: string }> = {
  PENDING_APPROVAL: {
    label: 'Menunggu persetujuan',
    pill: 'bg-[#fff1d4] text-[#8a5300]',
  },
  APPROVED: {
    label: 'Disetujui',
    pill: 'bg-[#def8e2] text-[#08752a]',
  },
  REJECTED: {
    label: 'Ditolak',
    pill: 'bg-[#fee2e2] text-[#9e351c]',
  },
  REVISION_REQUESTED: {
    label: 'Perlu revisi',
    pill: 'bg-[#fff1d4] text-[#8a5300]',
  },
  CREATED: {
    label: 'Dipesan',
    pill: 'bg-[#dfedfc] text-[#0061a8]',
  },
  CONFIRMED: {
    label: 'Dikonfirmasi',
    pill: 'bg-[#dfedfc] text-[#0061a8]',
  },
  PREPARING: {
    label: 'Disiapkan',
    pill: 'bg-[#fff1d4] text-[#8a5300]',
  },
  READY: {
    label: 'Siap diambil',
    pill: 'bg-[#def8e2] text-[#08752a]',
  },
  HANDED_OVER: {
    label: 'Diserahkan',
    pill: 'bg-[#dfedfc] text-[#0061a8]',
  },
  RECEIVED: {
    label: 'Diterima',
    pill: 'bg-[#def8e2] text-[#08752a]',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    pill: 'bg-[#fee2e2] text-[#9e351c]',
  },
};

function iconToneForStatus(status: string) {
  if (status === 'REJECTED' || status === 'CANCELLED') {
    return 'border-[#f5c7bc] bg-[#fee2e2] text-[#9e351c]';
  }
  if (
    status === 'PENDING_APPROVAL' ||
    status === 'REVISION_REQUESTED' ||
    status === 'PREPARING'
  ) {
    return 'border-[#f5dfa6] bg-[#fff1d4] text-[#8a5300]';
  }
  if (status === 'CREATED' || status === 'CONFIRMED' || status === 'HANDED_OVER') {
    return 'border-[#cce1f5] bg-[#dfedfc] text-[#0061a8]';
  }
  return 'border-[#cce9d4] bg-[#def8e2] text-[#08752a]';
}

export async function TradePanel({
  scope,
  contractId,
}: {
  scope: TradeScope;
  contractId?: string;
}) {
  const suffix =
    '?' +
    new URLSearchParams({
      role: scope.role,
      ...('companyId' in scope && scope.companyId
        ? { companyId: scope.companyId }
        : {}),
    });
  const rows = (await tradeRows(scope)).filter(
    ({ request, order }) =>
      (!contractId || request.contractId === contractId) &&
      (scope.role !== 'supplier' || order),
  );

  const pendingCount = rows.filter(
    ({ request }) => request.status === 'PENDING_APPROVAL',
  ).length;
  const completedCount = rows.filter(({ order }) =>
    ['RECEIVED', 'HANDED_OVER'].includes(order?.status ?? ''),
  ).length;

  return (
    <section className="panel mb-0!">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#def8e2] text-[#0a9b26]">
            <Package size={18} aria-hidden="true" />
          </span>
          <div>
            <h2>Pengadaan Sarana Produksi</h2>
            <p className="mt-0.5 text-xs text-[#3b4a58]">
              Riwayat pengajuan, persetujuan, dan pemenuhan pesanan dari kios
              mitra.
            </p>
          </div>
        </div>

        {rows.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            {pendingCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-[#fff1d4] px-2.5 py-1 text-[#8a5300] tabular-nums">
                {pendingCount} menunggu
              </span>
            )}
            <span className="inline-flex items-center rounded-full bg-[#def8e2] px-2.5 py-1 text-[#08752a] tabular-nums">
              {completedCount} selesai · {rows.length} total
            </span>
          </div>
        )}
      </div>

      {!rows.length ? (
        <div className="empty">
          <Package size={28} aria-hidden="true" className="text-[#08752a]" />
          <p className="font-semibold text-[#101719]">
            Belum ada pengadaan untuk ditampilkan.
          </p>
          <small>
            Pengajuan sarana produksi dari petugas atau rekomendasi Agen AI akan
            tampil di sini.
          </small>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {rows.map(({ request, order, number, supplier }) => {
            const status = order?.status ?? request.status;
            const meta = STATUS_META[status] ?? {
              label: status,
              pill: 'bg-[#eef2f6] text-[#3b4a58]',
            };
            const firstItem = request.items[0];
            const headline = firstItem
              ? request.items.length > 1
                ? `${firstItem.name ?? 'Produk'} +${request.items.length - 1} lainnya`
                : (firstItem.name ?? `Pengadaan ${number}`)
              : `Pengadaan ${number}`;
            const orderRoute = '/api/v1/orders/' + order?.id + '/';

            return (
              <details
                id={'pengadaan-' + request.id}
                key={request.id}
                className="group overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8] open:border-[#118c27]/50"
              >
                <summary className="flex min-h-[70px] cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#118c27] [&::-webkit-details-marker]:hidden">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${iconToneForStatus(status)}`}
                      aria-hidden="true"
                    >
                      <Store size={18} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-[14.5px] font-bold text-[#101719]">
                        {headline}
                      </strong>
                      <p className="mt-0.5 truncate text-xs text-[#3b4a58] tabular-nums">
                        {supplier} · {number} · {dateLabel(request.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    <strong className="text-sm font-bold text-[#101719] tabular-nums">
                      {money(request.total)}
                    </strong>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${meta.pill}`}
                    >
                      {meta.label}
                    </span>
                    <ChevronDown
                      size={17}
                      aria-hidden="true"
                      className="text-[#3b4a58] transition-transform duration-200 group-open:rotate-180"
                    />
                  </div>
                </summary>

                <div className="flex flex-col gap-4 border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                  {request.rationale && (
                    <div>
                      <span className="text-xs font-semibold text-[#3b4a58]">
                        Alasan &amp; Rekomendasi
                      </span>
                      <p className="mt-1 max-w-[75ch] whitespace-pre-wrap break-words text-[13.5px] leading-relaxed text-[#101719]">
                        {request.rationale}
                      </p>
                    </div>
                  )}

                  <div>
                    <span className="text-xs font-semibold text-[#3b4a58]">
                      Rincian Item ({request.items.length})
                    </span>
                    <ul className="mt-2 flex flex-col gap-2">
                      {request.items.map((item) => (
                        <li
                          key={item.productId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#dce5f0] bg-white px-3.5 py-2.5 text-xs"
                        >
                          <strong className="text-[#101719]">
                            {item.name ?? 'Produk'}
                          </strong>
                          <span className="font-medium text-[#3b4a58] tabular-nums">
                            {item.quantity} {item.unit} × {money(item.unitPrice)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {scope.role === 'farmer' &&
                    order &&
                    ['CONFIRMED', 'PREPARING', 'READY'].includes(
                      order.status,
                    ) &&
                    order.voucher && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#cce9d4] bg-[#edf9f0] px-3.5 py-2.5 text-xs text-[#08752a]">
                        <Ticket
                          size={15}
                          aria-hidden="true"
                          className="shrink-0"
                        />
                        <span className="font-semibold">
                          Voucher pengambilan:
                        </span>
                        <code className="break-all font-mono font-bold">
                          {order.voucher}
                        </code>
                      </div>
                    )}

                  {scope.role === 'officer' &&
                    'companyId' in scope &&
                    scope.companyId &&
                    request.status === 'PENDING_APPROVAL' && (
                      <ApprovalDecisionForm
                        requestId={request.id}
                        version={request.version}
                        companyId={scope.companyId}
                      />
                    )}

                  {scope.role === 'admin' &&
                    order &&
                    ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(
                      order.status,
                    ) && (
                      <div className="border-t border-[#e8eff5] pt-3">
                        <OperationForm
                          url={orderRoute + 'cancel' + suffix}
                          label="Batalkan pesanan"
                          confirm="Batalkan pesanan dan lepaskan reservasi?"
                        />
                      </div>
                    )}

                  {scope.role === 'supplier' && order && (
                    <div className="flex flex-wrap gap-3 border-t border-[#e8eff5] pt-3">
                      {order.status === 'CREATED' && (
                        <>
                          <OperationForm
                            url={orderRoute + 'confirm' + suffix}
                            label="Konfirmasi pesanan"
                          />
                          <OperationForm
                            url={orderRoute + 'reject' + suffix}
                            label="Tolak pesanan"
                            confirm="Tolak pesanan ini?"
                          />
                        </>
                      )}
                      {order.status === 'CONFIRMED' && (
                        <OperationForm
                          url={orderRoute + 'prepare' + suffix}
                          label="Mulai siapkan"
                        />
                      )}
                      {order.status === 'PREPARING' && (
                        <OperationForm
                          url={orderRoute + 'ready' + suffix}
                          label="Tandai siap diambil"
                        />
                      )}
                      {order.status === 'READY' && (
                        <OperationForm
                          url={orderRoute + 'handover' + suffix}
                          label="Validasi dan serahkan barang"
                        >
                          <Input name="voucher" label="Kode voucher petani" />
                        </OperationForm>
                      )}
                    </div>
                  )}

                  {scope.role === 'farmer' && order?.status === 'HANDED_OVER' && (
                    <div className="border-t border-[#e8eff5] pt-3">
                      <OperationForm
                        url={orderRoute + 'confirm-receipt' + suffix}
                        label="Konfirmasi penerimaan"
                        confirm="Konfirmasi barang sudah diterima?"
                      />
                    </div>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
