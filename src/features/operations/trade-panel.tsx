import { tradeRows, type TradeScope } from '@/server/services/procurement';
import { money, dateLabel } from '@/features/contracts/model';
import { OperationForm } from './form';
import { Input } from './fields';

const labels: Record<string, string> = {
  PENDING_APPROVAL: 'Menunggu persetujuan',
  APPROVED: 'Disetujui',
  REJECTED: 'Ditolak',
  REVISION_REQUESTED: 'Perlu revisi',
  CREATED: 'Dipesan',
  CONFIRMED: 'Dikonfirmasi',
  PREPARING: 'Disiapkan',
  READY: 'Siap diambil',
  HANDED_OVER: 'Diserahkan',
  RECEIVED: 'Diterima',
  CANCELLED: 'Dibatalkan',
};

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
  return (
    <section className="panel">
      <h2>Pengadaan</h2>
      {!rows.length && (
        <p className="hint">Belum ada pengadaan untuk ditampilkan.</p>
      )}
      {rows.map(({ request, order, number, supplier }) => {
        const status = order?.status ?? request.status;
        const orderRoute = '/api/v1/orders/' + order?.id + '/';
        return (
          <details id={'pengadaan-' + request.id} key={request.id}
            className="mt-4 border-t pt-3">
            <summary>
              {number} · {supplier} · {labels[status]} · {money(request.total)}
            </summary>
            <p className="mt-4">
              {dateLabel(request.createdAt)} · {request.rationale}
            </p>
            <ul className="mt-3">
              {request.items.map((item) => (
                <li key={item.productId}>
                  {item.name ?? 'Produk'} · {item.quantity} {item.unit} ×{' '}
                  {money(item.unitPrice)}
                </li>
              ))}
            </ul>
            {scope.role === 'officer' &&
              request.status === 'PENDING_APPROVAL' && (
                <div className="fields">
                  {[
                    ['approve', 'Setujui'],
                    ['reject', 'Tolak'],
                    ['request-revision', 'Minta revisi'],
                  ].map(([action, label]) => (
                    <OperationForm
                      key={action}
                      label={label}
                      fixed={{ version: request.version }}
                      url={
                        '/api/v1/approvals/' +
                        request.id +
                        '/' +
                        action +
                        suffix
                      }
                    >
                      <Input label={'Alasan · ' + label} name="reason" />
                    </OperationForm>
                  ))}
                </div>
              )}
            {scope.role === 'admin' &&
              order &&
              ['CREATED', 'CONFIRMED', 'PREPARING', 'READY'].includes(
                order.status,
              ) && (
                <OperationForm
                  url={orderRoute + 'cancel' + suffix}
                  label="Batalkan pesanan"
                  confirm="Batalkan pesanan dan lepaskan reservasi?"
                />
              )}
            {scope.role === 'supplier' && order && (
              <>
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
              </>
            )}
            {scope.role === 'farmer' &&
              order &&
              ['CONFIRMED', 'PREPARING', 'READY'].includes(order.status) &&
              order.voucher && (
                <p className="mt-3 break-all">
                  Voucher pengambilan · {order.voucher}
                </p>
              )}
            {scope.role === 'farmer' && order?.status === 'HANDED_OVER' && (
              <OperationForm
                url={orderRoute + 'confirm-receipt' + suffix}
                label="Konfirmasi penerimaan"
                confirm="Konfirmasi barang sudah diterima?"
              />
            )}
          </details>
        );
      })}
    </section>
  );
}
