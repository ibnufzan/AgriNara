'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Coins,
  FileText,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';

const COMPANY_GUIDES = [
  {
    id: 'dashboard',
    title: 'Panduan Penggunaan Dashboard',
    icon: LayoutDashboard,
    steps: [
      'Gunakan halaman Ringkasan untuk memantau jumlah kontrak aktif, mitra terdaftar, saldo modal virtual, dan fase budidaya lahan.',
      'Klik kartu metrik atau tautan lihat semua untuk langsung membuka modul detail terkait.',
    ],
  },
  {
    id: 'contracts',
    title: 'Cara Mengelola Kontrak Kemitraan',
    icon: FileText,
    steps: [
      'Pastikan petani sudah memiliki lahan aktif dan petugas lapangan penanggung jawab di menu Petani Mitra.',
      'Buat draf kontrak melalui tombol + Buat Kontrak, lalu kirim ke petani untuk persetujuan sebelum mengaktifkan kontrak dan rekening modalnya.',
    ],
  },
  {
    id: 'ai-center',
    title: 'Penggunaan AI Command Center',
    icon: Sparkles,
    steps: [
      'Agen AI otomatis menganalisis laporan budidaya terverifikasi dan menyusun draf pengadaan sesuai anggaran kontrak.',
      'Pantau tren eksekusi 7 hari, log aktivitas, dan jejak pemanggilan tool pada tab Detail Eksekusi.',
    ],
  },
  {
    id: 'escrow',
    title: 'Mengelola Modal Kemitraan (Escrow)',
    icon: Coins,
    steps: [
      'Saldo modal virtual dibuat per kontrak saat kontrak diaktifkan dan terbagi ke saldo Tersedia, Dicadangkan, dan Tersalurkan.',
      'Dana hanya berpindah ke Dicadangkan setelah pengadaan disetujui petugas dan berpindah ke Tersalurkan setelah petani mengonfirmasi penerimaan barang.',
    ],
  },
];

const COMPANY_FAQS = [
  {
    q: 'Apakah AI Agent dapat mencairkan modal escrow secara otomatis tanpa persetujuan?',
    a: 'Tidak. Seluruh pengadaan sarana produksi dari Agen AI tetap wajib melewati persetujuan Human-in-the-Loop oleh Petugas Lapangan sesuai batas persetujuan masing-masing.',
  },
  {
    q: 'Bagaimana cara mendaftarkan petani dan petugas lapangan baru?',
    a: 'Buka menu Petani Mitra atau Petugas Lapangan, klik tombol Tambah, lalu isi nama dan email. Sistem akan mengirimkan tautan aktivasi akun melalui email.',
  },
  {
    q: 'Mengapa kontrak belum bisa dibuat untuk petani tertentu?',
    a: 'Kontrak baru memerlukan petani berstatus aktif, minimal satu lahan terdaftar, dan penugasan petugas lapangan aktif pada petani tersebut.',
  },
  {
    q: 'Bagaimana cara mengunduh rekap operasional untuk pelaporan internal?',
    a: 'Buka menu Laporan, pilih jenis laporan yang diinginkan (Kontrak, Budidaya, Modal, Pengadaan, Kinerja, atau Aktivitas AI), lalu klik Unduh CSV.',
  },
  {
    q: 'Di mana cara menambahkan lahan dan menugaskan petugas untuk seorang petani?',
    a: 'Buka menu Petani Mitra lalu klik detail petani terkait. Di bagian Lahan Terdaftar Anda dapat menambahkan data lahan (alamat, koordinat, dan luas), serta menetapkan petugas lapangan penanggung jawab di halaman yang sama.',
  },
  {
    q: 'Apa yang harus dilakukan jika email aktivasi mitra tidak masuk atau kedaluwarsa?',
    a: 'Tautan aktivasi berlaku selama 24 jam. Buka kembali halaman mitra terkait (Petani Mitra, Petugas Lapangan, atau Kios Mitra) lalu klik kirim ulang setelah jeda 1 menit; tautan lama otomatis dibatalkan.',
  },
  {
    q: 'Bagaimana alur kerja Kios Mitra dan pencairan modal pengadaan?',
    a: 'Daftarkan kios melalui menu Kios Mitra. Setelah pengadaan disetujui petugas, saldo berpindah ke Dicadangkan dan voucher digital diterbitkan. Dana baru tercatat Tersalurkan setelah barang diserahkan di kios dan dikonfirmasi petani.',
  },
  {
    q: 'Apakah saldo Modal Kemitraan terhubung langsung ke rekening bank perusahaan?',
    a: 'Tidak. Modal Kemitraan menggunakan pencatatan escrow simulasi (virtual ledger) per kontrak untuk mengawal alokasi anggaran, pencadangan pengadaan, dan audit penyaluran barang. Jika pengadaan ditolak atau dibatalkan, saldo yang dicadangkan kembali ke Tersedia.',
  },
];

export function CompanyHelpClient() {
  const [activeTab, setActiveTab] = useState<'center' | 'faq'>('center');
  const [openGuideId, setOpenGuideId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  return (
    <div className="help-shell">
      {/* Centered segmented tabs matching Screen #11 */}
      <div className="mb-5 text-center">
        <div
          className="company-seg"
          role="tablist"
          aria-label="Tab bantuan perusahaan"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'center'}
            onClick={() => setActiveTab('center')}
            className="company-seg-btn"
          >
            Pusat Bantuan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            onClick={() => setActiveTab('faq')}
            className="company-seg-btn"
          >
            FAQ ({COMPANY_FAQS.length})
          </button>
        </div>
      </div>

      <section className="panel">
        {activeTab === 'center' ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.35fr)] lg:items-center">
            <div className="flex justify-center p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/kios-help-center.jpg"
                alt="Ilustrasi pusat bantuan AgriNara"
                className="h-auto w-full max-w-[330px] mix-blend-multiply"
              />
            </div>

            <div className="space-y-2.5">
              {COMPANY_GUIDES.map((guide) => {
                const Icon = guide.icon;
                const isOpen = openGuideId === guide.id;
                return (
                  <div
                    key={guide.id}
                    className={
                      'overflow-hidden rounded-[13px] border transition-colors ' +
                      (isOpen
                        ? 'border-[#118c27] bg-[#edf9f0]'
                        : 'border-[#dce5f0] bg-white hover:border-[#bfe4c8]')
                    }
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() =>
                        setOpenGuideId((prev) =>
                          prev === guide.id ? '' : guide.id,
                        )
                      }
                      className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#def8e2] text-[#0a9b26]">
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <strong className="text-sm font-semibold text-[#101719]">
                          {guide.title}
                        </strong>
                      </span>
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                        className={
                          'shrink-0 text-[#3b4a58] transition-transform ' +
                          (isOpen ? 'rotate-90' : '')
                        }
                      />
                    </button>
                    {isOpen && (
                      <ul className="list-disc space-y-1.5 pb-4 pl-14 pr-5 text-xs leading-relaxed text-[#3b4a58]">
                        {guide.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#dce5f0]">
            {COMPANY_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 text-left text-sm font-semibold text-[#101719]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={17}
                      aria-hidden="true"
                      className={
                        'shrink-0 text-[#3b4a58] transition-transform ' +
                        (isOpen ? 'rotate-180' : '')
                      }
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2 pr-6 text-sm leading-relaxed text-[#3b4a58]">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
