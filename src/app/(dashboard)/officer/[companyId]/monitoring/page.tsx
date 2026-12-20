import Link from 'next/link';
import { CloudRain, ExternalLink, ImageIcon } from 'lucide-react';
import { z } from 'zod';
import { dateLabel } from '@/features/contracts/model';
import {
  ReportStatusBadge,
  RiskBadge,
  formatFileSize,
} from '@/features/officer/badges';
import {
  attachmentViewHref,
  officerContext,
} from '@/features/officer/data';
import { records } from '@/server/repositories/contracts';
import { reportDetail, reports } from '@/server/services/monitoring';
import { fieldWeather } from '@/server/services/weather';

export default async function OfficerMonitoringPage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ farm?: string; risk?: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const query = await searchParams;

  const [contractList, reportRows] = await Promise.all([
    records(scope),
    reports(scope),
  ]);

  const farmMap = new Map<
    string,
    { id: string; name: string; farmer: string }
  >();
  for (const row of contractList) {
    if (!farmMap.has(row.farmId)) {
      farmMap.set(row.farmId, {
        id: row.farmId,
        name: row.farm,
        farmer: row.farmer,
      });
    }
  }
  const farms = Array.from(farmMap.values());

  const parsedFarm = z.uuid().safeParse(query.farm);
  const allowedFarm =
    parsedFarm.success && farmMap.has(parsedFarm.data)
      ? parsedFarm.data
      : undefined;

  const weather = allowedFarm
    ? await fieldWeather(companyId, allowedFarm)
    : null;

  const riskFilter = z.enum(['LOW', 'MEDIUM', 'HIGH']).safeParse(query.risk).data;
  const timeline = riskFilter
    ? reportRows.filter(({ report }) => report.risk === riskFilter)
    : reportRows;
  const details = await Promise.all(
    timeline.map(({ report }) => reportDetail(scope, report.id)),
  );

  const root = '/officer/' + companyId + '/monitoring';

  return (
    <>
      <div className="title">
        <div>
          <h1>Monitoring kebun</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Pantau cuaca aktual lahan binaan dan timeline laporan perkembangan
            budidaya.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2>Cuaca kebun (Open-Meteo)</h2>
            <p className="mt-1 text-xs text-[#52685e]">
              Data cuaca bersifat indikatif berdasarkan koordinat lahan petani
              binaan Anda.
            </p>
          </div>
          <Link
            className="text-link text-xs"
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Sumber: Open-Meteo
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
        </div>

        <form className="filters">
          <label className="min-w-[240px] flex-1">
            Pilih lahan binaan
            <select name="farm" defaultValue={allowedFarm ?? ''} required>
              <option value="">Pilih lahan</option>
              {farms.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.name} ({farm.farmer})
                </option>
              ))}
            </select>
          </label>
          <button
            className="secondary min-h-[44px] cursor-pointer self-end"
            type="submit"
          >
            Lihat cuaca
          </button>
        </form>

        {!farms.length && (
          <p className="hint">
            Daftar lahan muncul setelah ada kontrak petani binaan yang
            ditugaskan kepada Anda.
          </p>
        )}

        {allowedFarm &&
          (weather ? (
            <div className="mt-5">
              <dl className="grid grid-cols-1 divide-y divide-[#dfe7e1] border-y border-[#dfe7e1] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="py-4 sm:pr-5">
                  <dt className="text-xs text-[#52685e]">Suhu udara</dt>
                  <dd className="mt-1 text-2xl font-semibold text-[#113e30] tabular-nums">
                    {weather.temperature_2m} °C
                  </dd>
                </div>
                <div className="py-4 sm:px-5">
                  <dt className="text-xs text-[#52685e]">Kelembapan</dt>
                  <dd className="mt-1 text-2xl font-semibold text-[#113e30] tabular-nums">
                    {weather.relative_humidity_2m}%
                  </dd>
                </div>
                <div className="py-4 sm:pl-5">
                  <dt className="text-xs text-[#52685e]">Curah hujan</dt>
                  <dd className="mt-1 text-2xl font-semibold text-[#113e30] tabular-nums">
                    {weather.precipitation} mm
                  </dd>
                </div>
              </dl>
              <p className="mt-3 flex items-center gap-2 text-xs text-[#52685e]">
                <CloudRain
                  size={15}
                  aria-hidden="true"
                  className="text-[#167549]"
                />
                {weather.farm} · Diperbarui {weather.time} WIB
              </p>
            </div>
          ) : (
            <p className="hint">
              Data cuaca lahan belum tersedia saat ini. Coba beberapa saat lagi.
            </p>
          ))}
      </section>

      <section className="panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>Timeline laporan kebun</h2>
          <div
            className="flex flex-wrap gap-1 rounded-xl border border-[#dfe7e1] bg-[#f5f8f5] p-1"
            role="tablist"
            aria-label="Filter tingkat risiko laporan"
          >
            {[
              ['', 'Semua'],
              ['HIGH', 'Tinggi'],
              ['MEDIUM', 'Sedang'],
              ['LOW', 'Rendah'],
            ].map(([value, label]) => {
              const active = (riskFilter ?? '') === value;
              const href = value
                ? `${root}?${new URLSearchParams({
                    ...(allowedFarm ? { farm: allowedFarm } : {}),
                    risk: value,
                  })}`
                : allowedFarm
                  ? `${root}?farm=${allowedFarm}`
                  : root;
              return (
                <Link
                  key={label}
                  role="tab"
                  aria-selected={active}
                  href={href}
                  className={
                    'inline-flex min-h-[40px] items-center rounded-[10px] px-3 py-1.5 text-xs font-semibold hover:no-underline ' +
                    (active
                      ? 'bg-white text-[#113e30] shadow-xs'
                      : 'text-[#52685e] hover:text-[#113e30]')
                  }
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>

        {!timeline.length ? (
          <p className="hint">
            Belum ada laporan perkembangan untuk filter risiko ini.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#dfe7e1]">
            {timeline.map(({ report, farm, number }, index) => {
              const detail = details[index];
              return (
                <li key={report.id} className="py-4 first:pt-2 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <strong className="text-[#113e30]">{farm}</strong>
                      <span className="ml-2 text-xs text-[#52685e]">
                        {number} · {dateLabel(report.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <RiskBadge risk={report.risk} />
                      <ReportStatusBadge status={report.status} />
                    </div>
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#167549]">
                    {report.stage}
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[#113e30]">
                    {report.notes}
                  </p>
                  {detail.attachments.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {detail.attachments.map((photo, photoIdx) => (
                        <Link
                          key={photo.id}
                          prefetch={false}
                          target="_blank"
                          rel="noopener noreferrer"
                          href={attachmentViewHref(
                            report.id,
                            photo.id,
                            companyId,
                          )}
                          className="secondary min-h-[40px] text-xs hover:no-underline"
                        >
                          <ImageIcon size={14} aria-hidden="true" />
                          <span>
                            Foto {photoIdx + 1} ({formatFileSize(photo.fileSize)})
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
