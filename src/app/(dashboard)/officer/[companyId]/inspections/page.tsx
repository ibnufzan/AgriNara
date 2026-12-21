import Link from 'next/link';
import { CalendarDays } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import { RiskBadge } from '@/features/officer/badges';
import {
  officerContext,
  officerContractsList,
  officerReportsList,
} from '@/features/officer/data';

export default async function OfficerInspectionsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [contracts, reports] = await Promise.all([
    officerContractsList(scope),
    officerReportsList(scope),
  ]);

  const root = `/officer/${companyId}`;
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthLabel = new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(now);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;

  const activeContracts = contracts.filter((c) => c.status === 'ACTIVE');
  const highlightedDays = new Set<number>();
  for (const c of activeContracts) {
    const d = new Date(c.harvest + 'T00:00:00+07:00');
    if (d.getFullYear() === year && d.getMonth() === month) {
      highlightedDays.add(d.getDate());
    }
  }

  const highRiskReports = reports.filter(
    ({ report }) => report.risk === 'HIGH' || report.risk === 'MEDIUM',
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Jadwal Inspeksi</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola rencana dan prioritas kunjungan lapangan di wilayah binaan.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        {/* Monthly Calendar matching Image 2 */}
        <section className="panel">
          <div className="flex items-center justify-between border-b border-[#dce5f0] pb-3">
            <h2 className="capitalize">{monthLabel}</h2>
            <span className="text-xs text-[#3b4a58]">
              Tanggal target panen bulan ini
            </span>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs">
            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
              <div key={d} className="pb-1.5 font-semibold text-[#3b4a58]">
                {d}
              </div>
            ))}
            {Array.from({ length: firstDayOffset }, (_, i) => (
              <div key={`pad-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const isHighlighted = highlightedDays.has(day);
              const isToday = day === now.getDate();
              return (
                <div
                  key={day}
                  className={
                    'flex min-h-[38px] items-center justify-center rounded-full text-xs tabular-nums ' +
                    (isHighlighted
                      ? 'bg-[#16a34a] font-bold text-white'
                      : isToday
                        ? 'border border-[#118c27] bg-[#def8e2] font-bold text-[#08752a]'
                        : 'text-[#101719]')
                  }
                >
                  {day}
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming inspections list */}
        <section className="panel">
          <h2>Jadwal &amp; Prioritas Kunjungan</h2>
          <small className="mt-0.5 block text-[#3b4a58]">
            Disusun dari kontrak aktif dan laporan lapangan berisiko.
          </small>

          {!activeContracts.length && !highRiskReports.length ? (
            <div className="empty !py-8">
              <CalendarDays
                size={26}
                aria-hidden="true"
                className="text-[#08a630]"
              />
              <p className="font-medium text-[#101719]">
                Belum ada jadwal kunjungan lapangan.
              </p>
              <small className="text-[#3b4a58]">
                Prioritas inspeksi akan muncul otomatis saat kontrak aktif atau
                laporan berisiko tercatat.
              </small>
            </div>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {highRiskReports.slice(0, 3).map(({ report, farm, number }) => (
                <li
                  key={report.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f6d5c5] bg-[#fff7f2] px-4 py-3"
                >
                  <div>
                    <strong className="block text-sm text-[#101719]">
                      Tindak lanjut {farm} ({number})
                    </strong>
                    <small className="text-xs text-[#3b4a58]">
                      Laporan {report.stage} · {dateLabel(report.createdAt)}
                    </small>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskBadge risk={report.risk} />
                    <Link
                      href={`${root}/verifications`}
                      className="text-link text-xs"
                    >
                      Periksa
                    </Link>
                  </div>
                </li>
              ))}
              {activeContracts.slice(0, 4).map((c) => (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbfd] px-4 py-3"
                >
                  <div>
                    <strong className="block text-sm text-[#101719]">
                      Inspeksi {c.farm} - {c.crop}
                    </strong>
                    <small className="text-xs text-[#3b4a58]">
                      {c.address} · Target panen {dateLabel(c.harvest)}
                    </small>
                  </div>
                  <span className="rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a]">
                    Terjadwal
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
