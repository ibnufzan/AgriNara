import { ChevronDown, PlusCircle } from 'lucide-react';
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
  const canRequest = verified.length > 0 && stock.length > 0;

  return (
    <section className="panel mb-0!">
      <details className="group overflow-hidden rounded-2xl border border-[#cce9d4] bg-[#f3fbf5]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#08752a] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#118c27] [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <PlusCircle size={17} aria-hidden="true" />
            <span>Ajukan Pengadaan Sarana Produksi</span>
          </span>
          <ChevronDown
            size={17}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-open:rotate-180"
          />
        </summary>

        <div className="border-t border-[#cce9d4] bg-white px-4 py-4">
          {!canRequest ? (
            <p className="text-sm text-[#3b4a58]">
              Pengajuan memerlukan minimal satu laporan terverifikasi dan stok
              tersedia dari kios mitra.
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
              <div className="grid gap-4 sm:grid-cols-2">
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
                        {product.supplier} · {product.name} ·{' '}
                        {money(product.price)}/{product.unit}
                      </option>
                    ))}
                  </select>
                </label>
                <Input label="Jumlah" name="quantity" type="number" />
                <label className="sm:col-span-2">
                  Alasan kebutuhan
                  <textarea
                    name="rationale"
                    rows={3}
                    required
                    maxLength={3000}
                    placeholder="Jelaskan kebutuhan sarana produksi berdasarkan kondisi lapangan"
                  />
                </label>
              </div>
            </OperationForm>
          )}
        </div>
      </details>
    </section>
  );
}
