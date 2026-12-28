'use client';

import { useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  Handshake,
  Headset,
  Search,
  Sprout,
} from 'lucide-react';

type GuideCategory = 'penggunaan' | 'budidaya' | 'kemitraan' | 'kontak';

type GuideTopic = {
  id: string;
  title: string;
  subtitle: string;
  category: GuideCategory;
  details: string[];
};

const GUIDES: GuideTopic[] = [
  {
    id: 'penggunaan',
    title: 'Panduan Penggunaan',
    subtitle: 'Cara menggunakan platform AgriNara',
    category: 'penggunaan',
    details: [
      'Gunakan menu Kontrak Kemitraan untuk meninjau dan menyetujui kontrak baru dari perusahaan mitra.',
      'Laporkan kondisi tanaman secara berkala di menu Laporan Budidaya beserta maksimal 5 foto kebun.',
      'Setelah petugas menyetujui pengadaan, buka menu Voucher untuk mengambil kode pengambilan barang di kios mitra.',
    ],
  },
  {
    id: 'budidaya',
    title: 'Panduan Budidaya',
    subtitle: 'Tips dan panduan budidaya komoditas',
    category: 'budidaya',
    details: [
      'Ikuti tahapan pada menu Budidaya mulai dari Persiapan, Penanaman, Vegetatif, Generatif, hingga Panen.',
      'Pantau Kondisi Cuaca Lahan di Beranda sebelum menjadwalkan pemupukan atau penyemprotan pestisida.',
      'Jika ada serangan hama atau cuaca ekstrem, pilih tingkat risiko Sedang atau Tinggi saat mengirim laporan.',
    ],
  },
  {
    id: 'kemitraan',
    title: 'Informasi Kemitraan',
    subtitle: 'Ketentuan dan alur program kemitraan',
    category: 'kemitraan',
    details: [
      'Modal kemitraan berbentuk saldo virtual yang dialokasikan khusus untuk sarana produksi (pupuk, benih, pestisida).',
      'Saldo virtual tidak dapat ditarik tunai; pemakaiannya melalui voucher resmi yang divalidasi kios mitra.',
      'Saat masa panen tiba, laporkan hasil panen aktual pada detail kontrak untuk diverifikasi petugas lapangan.',
    ],
  },
  {
    id: 'kontak',
    title: 'Hubungi Kami',
    subtitle: 'Kirim pertanyaan ke tim AgriNara',
    category: 'kontak',
    details: [
      'Untuk kendala lapangan atau revisi laporan, hubungi petugas pendamping yang tercatat pada kontrak aktif Anda.',
      'Untuk pertanyaan administrasi kontrak, hubungi perusahaan mitra yang menaungi kemitraan lahan Anda.',
      'Pastikan seluruh perubahan kesepakatan dicatat resmi melalui fitur kontrak di dalam AgriNara.',
    ],
  },
];

const FAQS = [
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

const toneByCategory: Record<GuideCategory, { pill: string; icon: string }> = {
  penggunaan: { pill: 'bg-[#def8e2]', icon: 'text-[#0a9b26]' },
  budidaya: { pill: 'bg-[#dfedfc]', icon: 'text-[#007bcf]' },
  kemitraan: { pill: 'bg-[#fff1d4]', icon: 'text-[#cf8100]' },
  kontak: { pill: 'bg-[#ede6fc]', icon: 'text-[#5935d6]' },
};

export function HelpCenterClient({
  initialQuery = '',
  officerName,
  companyName,
}: {
  initialQuery?: string;
  officerName?: string | null;
  companyName?: string | null;
}) {
  const [activeTab, setActiveTab] = useState<'center' | 'faq'>('center');
  const [search, setSearch] = useState(initialQuery);
  const [selectedGuideId, setSelectedGuideId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const term = search.trim().toLowerCase();
  const filteredGuides = GUIDES.filter(
    (g) =>
      !term ||
      g.title.toLowerCase().includes(term) ||
      g.subtitle.toLowerCase().includes(term) ||
      g.details.some((d) => d.toLowerCase().includes(term)),
  );
  const filteredFaqs = FAQS.filter(
    (f) =>
      !term ||
      f.q.toLowerCase().includes(term) ||
      f.a.toLowerCase().includes(term),
  );

  const selectedGuide = selectedGuideId
    ? filteredGuides.find((g) => g.id === selectedGuideId)
    : undefined;

  const iconByCategory = {
    penggunaan: BookOpen,
    budidaya: Sprout,
    kemitraan: Handshake,
    kontak: Headset,
  };

  return (
    <section className="panel space-y-5">
      <div
        className="farmer-subtabs"
        role="tablist"
        aria-label="Tab pusat bantuan"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'center'}
          onClick={() => setActiveTab('center')}
          className="farmer-subtab"
        >
          Pusat Bantuan
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'faq'}
          onClick={() => setActiveTab('faq')}
          className="farmer-subtab"
        >
          FAQ ({filteredFaqs.length})
        </button>
      </div>

      <div className="farmer-help-search">
        <label htmlFor="help-search-input" className="sr-only">
          Cari topik bantuan
        </label>
        <Search size={16} aria-hidden="true" />
        <input
          id="help-search-input"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari topik bantuan..."
        />
      </div>

      {activeTab === 'center' ? (
        <>
          {!filteredGuides.length ? (
            <p className="py-6 text-center text-sm text-[#3b4a58]">
              Topik bantuan tidak ditemukan. Coba kata kunci lain atau buka tab
              FAQ.
            </p>
          ) : (
            <>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                {filteredGuides.map((guide) => {
                  const Icon = iconByCategory[guide.category];
                  const tone = toneByCategory[guide.category];
                  const active = selectedGuide?.id === guide.id;
                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() =>
                        setSelectedGuideId((prev) =>
                          prev === guide.id ? '' : guide.id,
                        )
                      }
                      className={
                        'flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border p-5 text-center transition-colors ' +
                        (active
                          ? 'border-[#118c27] bg-[#edf9f0]'
                          : 'border-[#dce5f0] bg-[#f4f8fb] hover:bg-[#edf9f0]')
                      }
                    >
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone.pill} ${tone.icon}`}
                      >
                        <Icon size={22} aria-hidden="true" />
                      </span>
                      <strong className="text-sm font-semibold text-[#101719]">
                        {guide.title}
                      </strong>
                      <span className="text-xs text-[#3b4a58]">
                        {guide.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedGuide && (
                <div className="rounded-2xl border border-[#dce5f0] bg-[#f4f8fb] p-5">
                  <h2 className="text-base font-semibold text-[#101719]">
                    {selectedGuide.title}
                  </h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#101719]">
                    {selectedGuide.details.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  {selectedGuide.id === 'kontak' &&
                    (officerName || companyName) && (
                      <div className="mt-4 border-t border-[#dce5f0] pt-3 text-xs text-[#3b4a58]">
                        <p>
                          Perusahaan mitra aktif:{' '}
                          <strong className="text-[#101719]">
                            {companyName ?? 'Belum terhubung'}
                          </strong>
                        </p>
                        <p className="mt-1">
                          Petugas pendamping:{' '}
                          <strong className="text-[#101719]">
                            {officerName ?? 'Belum ditugaskan'}
                          </strong>
                        </p>
                      </div>
                    )}
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <div className="divide-y divide-[#dce5f0]">
          {!filteredFaqs.length ? (
            <p className="py-6 text-center text-sm text-[#3b4a58]">
              Pertanyaan tidak ditemukan untuk kata kunci tersebut.
            </p>
          ) : (
            filteredFaqs.map((faq, idx) => {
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
            })
          )}
        </div>
      )}
    </section>
  );
}
