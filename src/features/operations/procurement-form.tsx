import { procurementOptions } from '@/server/services/procurement';
import type { Scope } from '@/server/repositories/contracts';
import { dateLabel, money } from '@/features/contracts/model';
import { OperationForm } from './form';
import { Input } from './fields';

export async function ProcurementForm({
  scope,
  contractId,
}: {
  scope: Scope;
  contractId: string;
}) {
  const { stock, verified } = await procurementOptions(scope, contractId);
  return (
    <section className="panel">
      <h2>Ajukan pengadaan</h2>
      {!verified.length || !stock.length ? (
        <p className="hint">
          Pengajuan memerlukan laporan terverifikasi dan stok dari kios mitra.
        </p>
      ) : (
        <OperationForm
          url={
            '/api/v1/procurement-requests?role=officer&companyId=' +
            scope.companyId
          }
          label="Ajukan untuk persetujuan"
          fixed={{ contractId }}
          procurement
        >
          <label>
            Laporan terverifikasi
            <select name="reportId" required>
              {verified.map((report) => (
                <option key={report.id} value={report.id}>
                  {report.stage} · {dateLabel(report.date)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Produk kios mitra
            <select name="product" required>
              {stock.map((product) => (
                <option
                  key={product.id}
                  value={product.supplierId + '/' + product.id}
                >
                  {product.supplier} · {product.name} · {money(product.price)}/
                  {product.unit}
                </option>
              ))}
            </select>
          </label>
          <Input label="Jumlah" name="quantity" type="number" />
          <label>
            Alasan kebutuhan
            <textarea name="rationale" required maxLength={3000} />
          </label>
        </OperationForm>
      )}
    </section>
  );
}
