import { Info } from 'lucide-react';
import { dateLabel, money } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';

const kindLabel: Record<string, string> = {
  ALLOCATE: 'Alokasi',
  ALLOCATION: 'Alokasi',
  RESERVE: 'Dicadangkan',
  RELEASE: 'Dilepaskan',
  DISBURSE: 'Tersalurkan',
  RETURN: 'Dikembalikan',
};

export default async function FarmerEscrowPage() {
  const { scope } = await farmerContext();
  const { escrowRows, ledgerRows, escrowTotals } =
    await farmerDashboardData(scope);

  const balances = [
    ['Tersedia', escrowTotals.available, '#c9f68a'],
    ['Dicadangkan', escrowTotals.reserved, '#ffd283'],
    ['Tersalurkan', escrowTotals.disbursed, '#81d5c6'],
    ['Dikembalikan', escrowTotals.returned, '#c2cad2'],
  ] as const;

  const contractByAccount = new Map(
    escrowRows.map((row) => [row.account.id, row.contractNumber]),
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Modal kemitraan (virtual)</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Rincian alokasi, pencadangan, dan penggunaan modal virtual pada
            kontrak Anda.
          </p>
        </div>
      </div>

      <section className="funds">
        <div className="flex items-center justify-between gap-2">
          <h2>Total alokasi modal virtual</h2>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs">
            Simulasi Escrow
          </span>
        </div>
        <strong className="tabular-nums">
          {money(escrowTotals.allocated)}
        </strong>
        <div className="track" aria-hidden="true">
          {balances.map(([name, value, color]) => (
            <span
              key={name}
              style={{
                background: color,
                flexGrow: value > 0n ? Number(value) : 0,
              }}
            />
          ))}
        </div>
        <div className="balances">
          {balances.map(([name, value, color]) => (
            <div key={name}>
              <span>
                <i style={{ background: color }} />
                {name}
              </span>
              <b className="tabular-nums">{money(value)}</b>
            </div>
          ))}
        </div>
      </section>

      <div
        className="mb-5 flex items-start gap-2.5 rounded-2xl border
          border-[#f5dfa6] bg-[#fffaf0] p-4 text-xs text-[#815007]"
      >
        <Info size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
        <p>
          <strong>Tidak ada penarikan tunai.</strong> Seluruh saldo merupakan
          simulasi modal virtual untuk pengadaan sarana produksi pertanian
          melalui voucher resmi di kios mitra.
        </p>
      </div>

      <section className="panel">
        <h2>Rincian per kontrak</h2>
        {!escrowRows.length ? (
          <p className="hint">
            Rekening virtual dibuat otomatis saat kontrak kemitraan diaktifkan
            oleh perusahaan.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-[#dfe7e1]">
            {escrowRows.map(({ account, contractNumber }) => (
              <li key={account.id} className="py-4 first:pt-1 last:pb-1">
                <div className="pair">
                  <strong>{contractNumber}</strong>
                  <span className="text-xs text-[#52685e]">
                    {account.closedAt ? 'Ditutup' : 'Aktif'}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                  <div>
                    <dt>Alokasi</dt>
                    <dd className="tabular-nums">{money(account.total)}</dd>
                  </div>
                  <div>
                    <dt>Tersedia</dt>
                    <dd className="tabular-nums">{money(account.available)}</dd>
                  </div>
                  <div>
                    <dt>Dicadangkan</dt>
                    <dd className="tabular-nums">{money(account.reserved)}</dd>
                  </div>
                  <div>
                    <dt>Tersalurkan</dt>
                    <dd className="tabular-nums">{money(account.disbursed)}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <h2>Riwayat mutasi modal</h2>
        {!ledgerRows.length ? (
          <p className="hint">Belum ada mutasi saldo virtual.</p>
        ) : (
          <ul className="mt-3 divide-y divide-[#dfe7e1]">
            {ledgerRows.map(({ entry, accountId }) => (
              <li
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3.5 first:pt-1 last:pb-1"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-[#eef1f3] px-2.5 py-0.5 text-xs font-medium text-[#52685e]">
                      {kindLabel[entry.kind] ?? entry.kind}
                    </span>
                    <strong className="text-[#113e30]">
                      {contractByAccount.get(accountId) ?? 'Kontrak'}
                    </strong>
                  </div>
                  <small className="mt-1 break-all">
                    {dateLabel(entry.createdAt)} · {entry.reference}
                  </small>
                </div>
                <strong className="tabular-nums">{money(entry.amount)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
