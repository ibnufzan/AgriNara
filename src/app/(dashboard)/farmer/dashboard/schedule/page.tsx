import { dateLabel, money, statusNames } from '@/features/contracts/model';
import { farmerContext, farmerDashboardData } from '@/features/farmer/data';
import { TradeStatusBadge } from '@/features/officer/badges';

export default async function FarmerSchedulePage() {
  const { scope } = await farmerContext();
  const { planRows, trades } = await farmerDashboardData(scope);

  const approvedTrades = trades.filter(
    ({ request }) => request.status === 'APPROVED',
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Jadwal budidaya</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Tahapan kegiatan dari rencana budidaya tervalidasi pada kontrak
            kemitraan Anda.
          </p>
        </div>
      </div>

      {!planRows.length ? (
        <section className="panel">
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada jadwal budidaya.
            </p>
            <p className="text-xs text-[#52685e]">
              Rencana budidaya muncul otomatis setelah kontrak kemitraan
              tersedia untuk akun Anda.
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {planRows.map(({ plan, contractNumber, crop, variety, status }) => {
            const lines = plan.activities
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean);
            return (
              <section key={plan.id} className="panel">
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#dfe7e1] pb-4">
                  <div>
                    <h2>
                      {plan.name} · {crop}
                    </h2>
                    <small className="mt-1">
                      {contractNumber}
                      {variety ? ` · ${variety}` : ''} · Validasi:{' '}
                      {plan.validator} ({dateLabel(plan.validatedAt)})
                    </small>
                  </div>
                  <span className={'tag ' + status}>{statusNames[status]}</span>
                </div>

                <ol className="relative ml-3 mt-5 space-y-4 border-l-2 border-[#dfe7e1] pl-6">
                  {lines.map((line, index) => (
                    <li key={index} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[31px] top-1.5 h-3.5 w-3.5
                          rounded-full border-2 border-[#167549] bg-white"
                      />
                      <p className="text-sm leading-relaxed text-[#113e30]">
                        {line}
                      </p>
                    </li>
                  ))}
                </ol>

                <p className="hint">Sumber rencana: {plan.source}</p>
              </section>
            );
          })}
        </div>
      )}

      {approvedTrades.length > 0 && (
        <section className="panel">
          <h2>Pengadaan yang disetujui</h2>
          <ul className="mt-3 divide-y divide-[#dfe7e1]">
            {approvedTrades.map(({ request, order, supplier, number }) => (
              <li
                key={request.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div>
                  <strong className="text-[#113e30]">
                    {number} · {supplier}
                  </strong>
                  <small className="tabular-nums">{money(request.total)}</small>
                </div>
                <TradeStatusBadge status={order?.status ?? request.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
