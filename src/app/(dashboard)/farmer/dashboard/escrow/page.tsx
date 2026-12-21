import { CheckCircle2, Info, Wallet } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';

const kindLabel: Record<string, string> = {
  ALLOCATE: 'Dialokasikan',
  ALLOCATION: 'Dialokasikan',
  RESERVE: 'Dicadangkan',
  RELEASE: 'Dilepaskan',
  DISBURSE: 'Tersalurkan',
  RETURN: 'Dikembalikan',
};

const kindBadgeClass: Record<string, string> = {
  ALLOCATE: 'bg-[#def8e2] text-[#08752a]',
  ALLOCATION: 'bg-[#def8e2] text-[#08752a]',
  RESERVE: 'bg-[#fff1d4] text-[#8a5300]',
  RELEASE: 'bg-[#eef2f7] text-[#3b4a58]',
  DISBURSE: 'bg-[#def8e2] text-[#08752a]',
  RETURN: 'bg-[#eef2f7] text-[#3b4a58]',
};

export default async function FarmerEscrowPage() {
  const { scope } = await farmerContext();
  const { escrowRows, ledgerRows, trades, escrowTotals } =
    await farmerDashboardData(scope);

  const contractByAccount = new Map(
    escrowRows.map((row) => [row.account.id, row.contractNumber]),
  );

  const orderLabelById = new Map<string, string>();
  for (const row of trades) {
    if (!row.order) continue;
    const summary = row.request.items
      .map((item) => `${item.name ?? 'Produk'} (${item.quantity} ${item.unit ?? ''})`)
      .join(', ');
    orderLabelById.set(row.order.id, summary || `Pesanan ${row.supplier}`);
  }

  return (
    <>
      <div className="title">
        <div>
          <h1>Modal Kemitraan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Informasi alokasi dan penggunaan modal virtual dari perusahaan mitra
            AgriNara.
          </p>
        </div>
      </div>

      {/* 3 tonal KPI cards matching Image 2 (#5) + company.css palette */}
      <section
        className="mb-4 grid gap-3 sm:grid-cols-3"
        aria-label="Ringkasan saldo modal virtual"
      >
        <div className="farmer-metric tone-green">
          <span className="farmer-metric-icon" aria-hidden="true">
            <Wallet size={22} />
          </span>
          <div className="farmer-metric-copy">
            <span>Total Modal</span>
            <strong className="tabular-nums">
              {money(escrowTotals.allocated)}
            </strong>
          </div>
          <span className="farmer-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="farmer-metric tone-blue">
          <span className="farmer-metric-icon" aria-hidden="true">
            <CheckCircle2 size={22} />
          </span>
          <div className="farmer-metric-copy">
            <span>Tersalurkan</span>
            <strong className="tabular-nums">
              {money(escrowTotals.disbursed)}
            </strong>
          </div>
          <span className="farmer-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>

        <div className="farmer-metric tone-amber">
          <span className="farmer-metric-icon" aria-hidden="true">
            <Wallet size={22} />
          </span>
          <div className="farmer-metric-copy">
            <span>Sisa Modal Tersedia</span>
            <strong className="tabular-nums">
              {money(escrowTotals.available)}
            </strong>
            <small className="mt-0.5 block text-xs text-[#3b4a58] tabular-nums">
              Dicadangkan: {money(escrowTotals.reserved)}
            </small>
          </div>
          <span className="farmer-metric-foliage" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>

      <div
        role="note"
        className="mb-4 flex items-start gap-2.5 rounded-2xl border border-[#d6ecdc] bg-[#edf9f0] p-4 text-xs text-[#101719]"
      >
        <Info
          size={17}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#08a630]"
        />
        <p>
          <strong>Simulasi modal virtual (tanpa penarikan tunai).</strong> Saldo
          digunakan khusus untuk pengadaan sarana produksi melalui voucher resmi
          di kios mitra.
        </p>
      </div>

      <section className="panel">
        <h2 className="mb-3">Rincian Penyaluran Modal</h2>
        {!ledgerRows.length ? (
          <div className="empty">
            <p className="font-medium text-[#101719]">
              Belum ada mutasi penyaluran modal.
            </p>
            <small className="text-[#3b4a58]">
              Alokasi awal, pencadangan pengadaan, dan penyaluran selesai akan
              tercatat otomatis di tabel ini.
            </small>
          </div>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Uraian</th>
                  <th className="text-right">Jumlah</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {ledgerRows.map(({ entry, accountId }) => {
                  const orderId = entry.reference.includes(':')
                    ? entry.reference.split(':')[1]
                    : '';
                  const contractNo =
                    contractByAccount.get(accountId) ?? 'Kontrak';
                  const description =
                    (orderId && orderLabelById.get(orderId)) ||
                    `${kindLabel[entry.kind] ?? entry.kind} modal · ${contractNo}`;
                  const badgeCls =
                    kindBadgeClass[entry.kind] ??
                    'bg-[#eef2f7] text-[#3b4a58]';

                  return (
                    <tr key={entry.id}>
                      <td className="text-[#3b4a58]">
                        {dateLabel(entry.createdAt)}
                      </td>
                      <td>
                        <div className="font-semibold text-[#101719]">
                          {description}
                        </div>
                        <small className="text-[#3b4a58]">{contractNo}</small>
                      </td>
                      <td className="text-right font-semibold text-[#101719] tabular-nums">
                        {money(entry.amount)}
                      </td>
                      <td>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeCls}`}
                        >
                          {kindLabel[entry.kind] ?? entry.kind}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
