'use client';

import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Handshake,
  Headset,
  Sprout,
} from 'lucide-react';

const FARMER_GUIDES = [
  {
    id: 'penggunaan',
    title: 'Panduan Penggunaan Dashboard',
    icon: BookOpen,
    steps: [
      'Gunakan menu Kontrak Kemitraan untuk meninjau dan menyetujui kontrak baru dari perusahaan mitra.',
      'Laporkan kondisi tanaman secara berkala di menu Laporan Budidaya beserta maksimal 5 foto kebun.',
      'Setelah petugas menyetujui pengadaan, buka menu Voucher untuk mengambil kode pengambilan barang di kios mitra.',
    ],
  },
  {
    id: 'budidaya',
    title: 'Panduan Budidaya Komoditas',
    icon: Sprout,
    steps: [
      'Ikuti tahapan pada menu Budidaya mulai dari Persiapan, Penanaman, Vegetatif, Generatif, hingga Panen.',
      'Pantau Kondisi Cuaca Lahan di Beranda sebelum menjadwalkan pemupukan atau penyemprotan pestisida.',
      'Jika ada serangan hama atau cuaca ekstrem, pilih tingkat risiko Sedang atau Tinggi saat mengirim laporan.',
    ],
  },
  {
    id: 'kemitraan',
    title: 'Informasi Kemitraan & Modal',
    icon: Handshake,
    steps: [
      'Modal kemitraan berbentuk saldo virtual yang dialokasikan khusus untuk sarana produksi (pupuk, benih, pestisida).',
      'Saldo virtual tidak dapat ditarik tunai; pemakaiannya melalui voucher resmi yang divalidasi kios mitra.',
      'Saat masa panen tiba, laporkan hasil panen aktual pada detail kontrak untuk diverifikasi petugas lapangan.',
    ],
  },
  {
    id: 'kontak',
    title: 'Pendampingan & Hubungi Kami',
    icon: Headset,
    steps: [
      'Untuk kendala lapangan atau revisi laporan, hubungi petugas pendamping yang tercatat pada kontrak aktif Anda.',
      'Untuk pertanyaan administrasi kontrak, hubungi perusahaan mitra yang menaungi kemitraan lahan Anda.',
      'Pastikan seluruh perubahan kesepakatan dicatat resmi melalui fitur kontrak di dalam AgriNara.',
    ],
  },
];

const FARMER_FAQS = [
  {
    q: 'Apakah saldo Modal Kemitraan bisa ditarik menjadi uang tunai?',
    a: 'Tidak. Modal Kemitraan adalah simulasi escrow virtual yang khusus dipakai untuk pengadaan pupuk, benih, dan pestisida melalui voucher resmi di kios mitra.',
  },
  {
    q: 'Bagaimana cara mendapatkan voucher pengambilan pupuk di kios?',
    a: 'Kirim laporan kondisi kebun di menu Laporan Budidaya. Setelah petugas lapangan memverifikasi laporan dan menyetujui pengadaan, kios akan mengonfirmasi pesanan dan kode voucher muncul otomatis di menu Voucher.',
  },
  {
    q: 'Apa yang harus dilakukan setelah menerima barang dari kios?',
    a: 'Periksa kesesuaian jenis dan jumlah barang. Setelah sesuai, buka menu Voucher dan tekan tombol Konfirmasi penerimaan barang agar transaksi selesai tercatat.',
  },
  {
    q: 'Kenapa laporan saya berstatus Perlu revisi?',
    a: 'Petugas lapangan memerlukan keterangan tambahan atau foto lahan yang lebih jelas. Buka menu Laporan Budidaya, baca catatan petugas, perbaiki isi laporan, lalu kirim ulang.',
  },
  {
    q: 'Bagaimana jika saya lupa kata sandi akun petani?',
    a: 'Gunakan tautan Lupa kata sandi di halaman masuk menggunakan alamat email yang terdaftar pada undangan perusahaan mitra.',
  },
];

export function HelpCenterClient({
  officerName,
  companyName,
}: {
  initialQuery?: string;
  officerName?: string | null;
  companyName?: string | null;
}) {
  const [activeTab, setActiveTab] = useState<'center' | 'faq'>('center');
  const [openGuideId, setOpenGuideId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  return (
    <div className="help-shell">
      <div className="mb-5 text-center">
        <div
          className="farmer-seg"
          role="tablist"
          aria-label="Tab bantuan petani"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'center'}
            onClick={() => setActiveTab('center')}
            className="farmer-seg-btn"
          >
            Pusat Bantuan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            onClick={() => setActiveTab('faq')}
            className="farmer-seg-btn"
          >
            FAQ ({FARMER_FAQS.length})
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
              {FARMER_GUIDES.map((guide) => {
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
                      <div className="pb-4 pl-14 pr-5">
                        <ul className="list-disc space-y-1.5 text-xs leading-relaxed text-[#3b4a58]">
                          {guide.steps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ul>
                        {guide.id === 'kontak' &&
                          (officerName || companyName) && (
                            <div className="mt-3 rounded-lg border border-[#cce6d3] bg-white/80 px-3 py-2 text-xs text-[#3b4a58]">
                              <p>
                                Perusahaan mitra:{' '}
                                <strong className="text-[#101719]">
                                  {companyName ?? 'Belum terhubung'}
                                </strong>
                              </p>
                              <p className="mt-0.5">
                                Petugas pendamping:{' '}
                                <strong className="text-[#101719]">
                                  {officerName ?? 'Belum ditugaskan'}
                                </strong>
                              </p>
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#dce5f0]">
            {FARMER_FAQS.map((faq, idx) => {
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
