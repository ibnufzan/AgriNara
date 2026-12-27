import { Suspense } from 'react';
import { desc, eq } from 'drizzle-orm';
import { AlertTriangle, CloudRain, Droplets, Thermometer } from 'lucide-react';
import { z } from 'zod';
import { db } from '@/db';
import { audit } from '@/db/schema/operations';
import {
  companyMonitoringData,
  companyTradesList,
  companyWeatherForecast,
} from '@/features/company/data';
import {
  MonitoringView,
  ProcurementView,
  type ProcurementViewItem,
} from '@/features/company/operations-client';
import { dateLabel } from '@/features/contracts/model';
import { ReportsPanel } from '@/features/operations/report-panel';
import { requireCompany } from '@/server/auth/route-access';
import { cachedRead } from '@/server/read-cache';

async function MonitoringWeatherCard({
  companyId,
  farm,
}: {
  companyId: string;
  farm: {
    farmId: string;
    farmName: string;
    latitude: string;
    longitude: string;
  };
}) {
  const weather = await companyWeatherForecast(
    companyId,
    farm.farmId,
    farm.farmName,
    farm.latitude,
    farm.longitude,
  );
  if (!weather) return null;

  return (
    <div className="rounded-2xl border border-[#cce9d4] bg-[#f3fbf5] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-xs font-bold text-[#08752a]">
          Prakiraan Cuaca · {weather.farm}
        </strong>
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-semibold text-[#3b4a58] hover:text-[#08752a]"
        >
          Open-Meteo
        </a>
      </div>

      {weather.alertSummary && (
        <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#f5dfa6] bg-[#fff8e6] px-3 py-2 text-xs font-semibold text-[#8a5300]">
          <AlertTriangle
            size={15}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <span>{weather.alertSummary}</span>
        </div>
      )}

      <div className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
        <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
          <span className="inline-flex items-center gap-1 text-[#3b4a58]">
            <Thermometer size={13} aria-hidden="true" /> Suhu
          </span>
          <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
            {weather.temperature_2m} °C
          </strong>
        </div>
        <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
          <span className="inline-flex items-center gap-1 text-[#3b4a58]">
            <Droplets size={13} aria-hidden="true" /> Kelembapan
          </span>
          <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
            {weather.relative_humidity_2m}%
          </strong>
        </div>
        <div className="rounded-xl border border-[#dceee1] bg-white px-2.5 py-2">
          <span className="inline-flex items-center gap-1 text-[#3b4a58]">
            <CloudRain size={13} aria-hidden="true" /> Hujan
          </span>
          <strong className="mt-0.5 block text-sm text-[#101719] tabular-nums">
            {weather.precipitation} mm
          </strong>
        </div>
      </div>

      {weather.daily.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-1.5 text-center text-[11px] sm:grid-cols-5">
          {weather.daily.slice(0, 5).map((day) => {
            const dayLabel = new Intl.DateTimeFormat('id-ID', {
              weekday: 'short',
              day: 'numeric',
              timeZone: 'Asia/Jakarta',
            }).format(new Date(day.date + 'T00:00:00+07:00'));
            return (
              <div
                key={day.date}
                className="rounded-xl border border-[#dceee1] bg-white px-1.5 py-2"
              >
                <span className="block font-semibold text-[#3b4a58]">
                  {dayLabel}
                </span>
                <strong className="mt-0.5 block text-xs text-[#101719] tabular-nums">
                  {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
                </strong>
                <span className="mt-0.5 block text-[10px] text-[#08752a] tabular-nums">
                  {day.precipitationSum.toFixed(1)} mm
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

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

  const [monitoringFarms, trades, events] = await Promise.all([
    isMonitoring ? companyMonitoringData(companyId) : Promise.resolve([]),
    isProcurement ? companyTradesList(companyId, userId) : Promise.resolve([]),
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
  ]);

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

  const targetFarm =
    (farm.success
      ? monitoringFarms.find((item) => item.farmId === farm.data)
      : undefined) ??
    monitoringFarms[0] ??
    null;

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
        weatherSlot={
          targetFarm ? (
            <Suspense
              fallback={
                <div className="rounded-2xl border border-[#cce9d4] bg-[#f3fbf5] p-3.5 text-xs text-[#3b4a58]">
                  Memuat prakiraan cuaca...
                </div>
              }
            >
              <MonitoringWeatherCard companyId={companyId} farm={targetFarm} />
            </Suspense>
          ) : null
        }
      />

      <Suspense
        fallback={
          <section className="panel">
            <h2>Laporan kebun</h2>
            <p className="hint">Memuat laporan kebun...</p>
          </section>
        }
      >
        <ReportsPanel scope={scope} />
      </Suspense>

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
