import Link from 'next/link';
import { CalendarDays, Info } from 'lucide-react';
import { officerContext } from '@/features/officer/data';

// TODO: Sambungkan ke endpoint /api/v1/inspections setelah tabel dan API backend tersedia.
export default async function OfficerInspectionsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await officerContext(companyId);

  return (
    <>
      <div className="title">
        <div>
          <h1>Jadwal inspeksi</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Perencanaan kunjungan lapangan berdasarkan fase budidaya dan temuan
            risiko.
          </p>
        </div>
        <span className="tag text-xs font-medium text-[#52685e]">
          Segera hadir
        </span>
      </div>

      <div
        className="mb-5 flex items-start gap-3 rounded-2xl border
          border-[#f5dfa6] bg-[#fffaf0] p-4 text-sm text-[#815007]"
      >
        <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
        <div>
          <strong className="block">Halaman ini menunggu endpoint backend</strong>
          <p className="mt-0.5 text-xs">
            Tampilan frontend sudah disiapkan sesuai daftar fitur PRD (P1).
            Pembuatan dan penyimpanan jadwal kunjungan akan aktif setelah
            endpoint <code>/api/v1/inspections</code> tersedia.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="empty">
          <CalendarDays size={30} aria-hidden="true" />
          <h2 className="text-base font-semibold text-[#113e30]">
            Belum ada jadwal inspeksi
          </h2>
          <p className="max-w-md text-xs text-[#52685e]">
            Saat ini Anda tetap dapat memantau lahan binaan, cuaca Open-Meteo,
            dan memverifikasi laporan petani dari halaman yang sudah aktif.
          </p>
          <Link
            href={'/officer/' + companyId + '/farmers'}
            className="secondary mt-2 min-h-[44px] hover:no-underline"
          >
            Lihat petani binaan
          </Link>
        </div>
      </section>
    </>
  );
}
