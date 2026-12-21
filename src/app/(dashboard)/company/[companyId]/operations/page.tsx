import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { audit } from '@/db/schema/operations';
import { companyMonitoringData } from '@/features/company/data';
import {
  MonitoringView,
  ProcurementView,
  type ProcurementViewItem,
} from '@/features/company/operations-client';
import { dateLabel } from '@/features/contracts/model';
import { ReportsPanel } from '@/features/operations/report-panel';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';
import { tradeRows } from '@/server/services/procurement';
import { fieldWeather } from '@/server/services/weather';

export default async function Operations({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ farm?: string; view?: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const scope = { role: 'admin', companyId, userId } as const;
  const { view, farm: farmId } = await searchParams;
  const farm = z.uuid().safeParse(farmId);

  const isProcurement = view === 'procurement';
  const isMonitoring = !isProcurement;

  const [monitoringFarms, trades, events, requestedWeather] = await Promise.all([
    isMonitoring ? companyMonitoringData(companyId) : Promise.resolve([]),
    isProcurement
      ? cachedRead(`company:trades:${companyId}`, () => tradeRows(scope))
      : Promise.resolve([]),
    isMonitoring
      ? cachedRead(`company:audit:${companyId}`, () =>
          db()
            .select()
            .from(audit)
            .where(eq(audit.companyId, companyId))
            .orderBy(desc(audit.createdAt))
            .limit(15),
        )
      : Promise.resolve([]),
    isMonitoring && farm.success ? fieldWeather(companyId, farm.data) : null,
  ]);

  const weather =
    requestedWeather ??
    (isMonitoring && !farm.success && monitoringFarms[0]
      ? await fieldWeather(companyId, monitoringFarms[0].farmId)
      : null);

  if (isProcurement) {
    const procurementItems: ProcurementViewItem[] = trades.map(
      ({ request, order, number, supplier }) => ({
        id: request.id,
        contractId: request.contractId,
        contractNumber: number,
        supplier,
        total: String(request.total),
        rationale: request.rationale,
        createdAtLabel: dateLabel(request.createdAt),
        requestStatus: request.status,
        orderId: order?.id ?? null,
        orderStatus: order?.status ?? null,
        items: request.items.map((item) => ({
          productId: item.productId,
          name: item.name ?? 'Sarana produksi',
          quantity: item.quantity,
          unit: item.unit ?? 'unit',
          unitPrice: item.unitPrice,
        })),
      }),
    );

    return (
      <>
        <div className="title">
          <div>
            <h1>Pengadaan</h1>
            <p>Kelola kebutuhan pertanian untuk petani mitra.</p>
          </div>
        </div>
        <ProcurementView companyId={companyId} rows={procurementItems} />
      </>
    );
  }

  return (
    <>
      <div className="title">
        <div>
          <h1>Monitoring Budidaya</h1>
          <p>Pantau perkembangan budidaya dan kondisi lahan mitra.</p>
        </div>
      </div>

      <MonitoringView
        companyId={companyId}
        farms={monitoringFarms}
        selectedFarmId={farm.success ? farm.data : null}
        weather={weather}
      />

      <ReportsPanel scope={scope} />

      <section className="panel">
        <details>
          <summary className="cursor-pointer font-semibold text-[#101719]">
            Jejak Audit Operasional ({events.length})
          </summary>
          {events.length ? (
            <ul className="mt-3 divide-y divide-[#edf3ef] text-xs">
              {events.map((event) => (
                <li
                  key={event.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  <code className="font-semibold text-[#08752a]">
                    {event.action}
                  </code>
                  <span className="text-[#3b4a58]">
                    {dateLabel(event.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="hint">Belum ada aktivitas operasional.</p>
          )}
        </details>
      </section>
    </>
  );
}
