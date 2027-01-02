'use client';

import { useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Package,
  QrCode,
  Wallet,
} from 'lucide-react';

const HELP_GUIDES = [
  {
    id: 'produk',
    title: 'Panduan Mengelola Produk',
    icon: Package,
    steps: [
      'Buka menu Katalog Produk dan tekan tombol + Tambah Produk untuk mendaftarkan pupuk, benih, atau pestisida.',
      'Pastikan satuan (karung, botol, kg) dan harga satuan sesuai kesepakatan kemitraan perusahaan.',
      'Nonaktifkan produk sementara bila stok kosong agar tidak dipilih dalam pengadaan baru.',
    ],
  },
  {
    id: 'pesanan',
    title: 'Cara Memproses Pesanan',
    icon: ClipboardList,
    steps: [
      'Pesanan masuk di menu Pesanan berasal dari pengadaan yang sudah disetujui petugas lapangan.',
      'Konfirmasi pesanan baru, ubah status ke Diproses saat barang disiapkan, lalu tandai Siap Diambil.',
      'Setelah status Siap Diambil, kode voucher otomatis aktif di dashboard petani.',
    ],
  },
  {
    id: 'voucher',
    title: 'Cara Validasi Voucher',
    icon: QrCode,
    steps: [
      'Minta petani menunjukkan QR atau kode UUID voucher saat mengambil barang di kios.',
      'Masukkan kode UUID pada menu Validasi Voucher untuk memverifikasi kesesuaian pesanan.',
      'Serahkan barang hanya setelah sistem mencatat validasi berhasil.',
    ],
  },
  {
    id: 'settlement',
    title: 'Penyelesaian Pembayaran (Settlement)',
    icon: Wallet,
    steps: [
      'Settlement virtual tercatat otomatis setelah petani mengonfirmasi penerimaan barang.',
      'Pantau status Selesai, Diproses, dan Tertunda pada menu Penyelesaian Pembayaran.',
      'Fitur ini adalah simulasi pembukuan virtual dan tidak melakukan transfer bank otomatis.',
    ],
  },
  {
    id: 'alur',
    title: 'Contoh Alur Operasional Kios',
    icon: Activity,
    steps: [
      '1. Petugas menyetujui pengadaan -> 2. Kios konfirmasi pesanan -> 3. Kios siapkan barang -> 4. Petani datang membawa kode voucher -> 5. Kios validasi voucher -> 6. Petani konfirmasi penerimaan -> 7. Settlement selesai.',
    ],
  },
];

const HELP_FAQS = [
  {
    q: 'Mengapa kode voucher petani tidak ditampilkan di halaman pesanan kios?',
    a: 'Demi keamanan transaksi, kode voucher hanya dimiliki petani. Kasir kios memvalidasinya saat petani hadir mengambil barang.',
  },
  {
    q: 'Kapan status settlement virtual berubah menjadi Selesai?',
    a: 'Tepat setelah barang diserahkan melalui Validasi Voucher dan petani menekan tombol Konfirmasi penerimaan barang di dashboardnya.',
  },
  {
    q: 'Bagaimana cara memperbarui stok produk yang menipis?',
    a: 'Buka menu Persediaan, lalu gunakan form penyesuaian stok pada baris produk yang perlu ditambah.',
  },
  {
    q: 'Bagaimana cara terhubung dengan perusahaan mitra baru?',
    a: 'Admin perusahaan dapat menautkan akun kios Anda menggunakan email terdaftar melalui menu Mitra perusahaan.',
  },
];

export function SupplierHelpClient() {
  const [activeTab, setActiveTab] = useState<'center' | 'faq'>('center');
  const [openGuideId, setOpenGuideId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  return (
    <div className="help-shell">
      <div className="mb-5 text-center">
        <div className="supplier-seg" role="tablist" aria-label="Tab bantuan kios">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'center'}
            onClick={() => setActiveTab('center')}
            className="supplier-seg-btn"
          >
            Pusat Bantuan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            onClick={() => setActiveTab('faq')}
            className="supplier-seg-btn"
          >
            FAQ ({HELP_FAQS.length})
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
              {HELP_GUIDES.map((guide) => {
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
            {HELP_FAQS.map((faq, idx) => {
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
