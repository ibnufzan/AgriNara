import Link from 'next/link';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { audit } from '@/db/schema/operations';
import { requireCompany } from '@/server/auth/route-access';
import { partnerData } from '@/server/services/partners';
import { fieldWeather } from '@/server/services/weather';
import { ReportsPanel } from '@/features/operations/report-panel';
import { TradePanel } from '@/features/operations/trade-panel';
import { dateLabel } from '@/features/contracts/model';

export default async function Operations({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ farm?: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const scope = { role: 'admin', companyId, userId } as const;
  const farm = z.uuid().safeParse((await searchParams).farm);
  const [{ parcels }, events, weather] = await Promise.all([
    partnerData(companyId),
    db()
      .select()
      .from(audit)
      .where(eq(audit.companyId, companyId))
      .orderBy(desc(audit.createdAt))
      .limit(20),
    farm.success ? fieldWeather(companyId, farm.data) : null,
  ]);
  return (
    <>
      <div className="title">
        <h1>Monitoring dan pengadaan</h1>
      </div>
      <section className="panel">
        <h2>Cuaca kebun</h2>
        <form className="filters">
          <label>
            Pilih lahan
            <select name="farm" defaultValue={farm.data ?? ''} required>
              <option value="">Pilih</option>
              {parcels.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <button className="secondary">Lihat cuaca</button>
        </form>
        {farm.success &&
          (weather ? (
            <p className="hint">
              {weather.farm} · {weather.temperature_2m} °C · Kelembapan{' '}
              {weather.relative_humidity_2m}% · Hujan {weather.precipitation} mm
            </p>
          ) : (
            <p className="hint">Cuaca lahan belum bisa dimuat. Coba lagi.</p>
          ))}
        <Link className="text-link mt-3" href="https://open-meteo.com/">
          Open-Meteo
        </Link>
      </section>
      <ReportsPanel scope={scope} />
      <TradePanel scope={scope} />
      <section className="panel">
        <h2>Jejak audit</h2>
        {events.length ? (
          events.map((event) => (
            <p className="pair" key={event.id}>
              {event.action}
              <span>{dateLabel(event.createdAt)}</span>
            </p>
          ))
        ) : (
          <p className="hint">Belum ada aktivitas operasional.</p>
        )}
      </section>
    </>
  );
}
