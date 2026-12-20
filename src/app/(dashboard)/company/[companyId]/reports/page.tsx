import Link from 'next/link';
import {
  ArrowRight, Download, FileText, Leaf, Package, Sparkles, UsersRound, Wallet,
} from 'lucide-react';
import { requireCompany } from '@/server/auth/route-access';

const reports = [
  ['Laporan Kontrak', 'Status kontrak dan target produksi.', '/contracts', FileText, 'green'],
  ['Laporan Budidaya', 'Laporan lapangan dan hasil verifikasi.', '/operations?view=monitoring', Leaf, 'green'],
  ['Laporan Modal', 'Saldo rekening kontrak dan mutasi escrow.', '/escrow', Wallet, 'amber'],
  ['Laporan Pengadaan', 'Permintaan pengadaan dan status pesanan.', '/operations?view=procurement', Package, 'amber'],
  ['Laporan Penugasan', 'Petugas lapangan dan jumlah petani binaan.', '/partners?view=officers', UsersRound, 'blue'],
  ['Laporan Aktivitas AI', 'Hasil analisis dan status rekomendasi.', '/activity', Sparkles, 'violet'],
] as const;

export default async function Page({ params }: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const root = '/company/' + companyId;
  return (
    <>
      <div className="title">
        <div><h1>Laporan</h1><p>Lihat catatan operasional kemitraan berdasarkan modul.</p></div>
        <a className="primary" href={'/api/v1/companies/current/report-summary?companyId=' + companyId}>
          <Download size={17} aria-hidden /> Unduh ringkasan
        </a>
      </div>
      <div className="company-widgets">
        {reports.map(([title, description, path, Icon, tone]) => (
          <Link key={title} className={`company-card company-report tone-${tone}`} href={root + path}>
            <span className="company-metric-icon"><Icon size={24} aria-hidden /></span>
            <span><strong>{title}</strong><small>{description}</small></span>
            <ArrowRight size={17} aria-hidden />
          </Link>
        ))}
      </div>
    </>
  );
}
