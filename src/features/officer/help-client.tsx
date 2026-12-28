'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  Activity,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  FileText,
} from 'lucide-react';

const OFFICER_GUIDES = [
  {
    id: 'laporan',
    title: 'Panduan Mengelola Laporan',
    icon: FileText,
    steps: [
      'Pantau seluruh laporan budidaya petani binaan di menu Verifikasi Laporan.',
      'Periksa foto lapangan, catatan fase tanaman, dan tingkat risiko sebelum mengambil keputusan.',
    ],
  },
  {
    id: 'verifikasi',
    title: 'Cara Memverifikasi Laporan',
    icon: ClipboardCheck,
    steps: [
      'Buka laporan berstatus Menunggu, lalu pilih Verifikasi jika kondisi lapangan sesuai.',
      'Pilih Minta revisi beserta catatan perbaikan jika foto atau data lahan belum lengkap.',
    ],
  },
  {
    id: 'pengadaan',
    title: 'Cara Menyetujui Pengadaan',
    icon: FileCheck2,
    steps: [
      'Tinjau rekomendasi kebutuhan pupuk, benih, atau pestisida di menu Persetujuan Pengadaan.',
      'Pastikan nilai pengadaan sesuai batas persetujuan dan saldo modal virtual kontrak sebelum menyetujui.',
    ],
  },
  {
    id: 'inspeksi',
    title: 'Cara Memantau Jadwal Inspeksi',
    icon: CalendarDays,
    steps: [
      'Gunakan menu Jadwal Inspeksi untuk memantau prioritas kunjungan lahan berdasarkan laporan berisiko dan target panen.',
    ],
  },
  {
    id: 'alur',
    title: 'Contoh Alur Operasional Petugas',
    icon: Activity,
    steps: [
      '1. Petani kirim laporan -> 2. Petugas verifikasi laporan -> 3. Agen AI menyusun draf pengadaan -> 4. Petugas menyetujui pengadaan -> 5. Kios memproses pesanan & menerbitkan voucher.',
    ],
  },
];

const OFFICER_FAQS = [
  {
    q: 'Apakah agen AI bisa langsung mengeluarkan voucher tanpa persetujuan petugas?',
    a: 'Tidak. Seluruh pengadaan sarana produksi yang menggunakan saldo modal virtual wajib melalui persetujuan Human-in-the-Loop petugas lapangan.',
  },
  {
    q: 'Apa yang terjadi jika saya memilih Minta Revisi pada laporan petani?',
    a: 'Status laporan kembali ke petani beserta catatan Anda sehingga petani dapat memperbaiki isi atau menambah foto lalu mengirim ulang.',
  },
  {
    q: 'Bagaimana cara melihat batas nominal persetujuan pengadaan saya?',
    a: 'Buka menu Pengaturan -> Profil Saya untuk melihat batas persetujuan yang ditetapkan admin perusahaan.',
  },
];

export function OfficerHelpClient() {
  const [activeTab, setActiveTab] = useState<'center' | 'faq'>('center');
  const [openGuideId, setOpenGuideId] = useState<string>('');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  return (
    <>
      <div className="mb-5 flex justify-center">
        <div
          className="officer-seg"
          role="tablist"
          aria-label="Tab bantuan petugas"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'center'}
            onClick={() => setActiveTab('center')}
            className="officer-seg-btn flex-1 sm:min-w-[140px] sm:flex-none"
          >
            Pusat Bantuan
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'faq'}
            onClick={() => setActiveTab('faq')}
            className="officer-seg-btn flex-1 sm:min-w-[140px] sm:flex-none"
          >
            FAQ ({OFFICER_FAQS.length})
          </button>
        </div>
      </div>

      <section className="panel">
        {activeTab === 'center' ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(240px,0.85fr)_minmax(0,1.35fr)] lg:items-center">
            <div className="flex justify-center p-2">
              <Image
                src="/images/kios-help-center.jpg"
                alt="Ilustrasi pusat bantuan AgriNara"
                width={340}
                height={260}
                className="h-auto w-full max-w-[320px] mix-blend-multiply"
              />
            </div>

            <div className="space-y-2.5">
              {OFFICER_GUIDES.map((guide) => {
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
                      className="officer-item-link flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left"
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
            {OFFICER_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={faq.q} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="officer-item-link flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 text-left text-sm font-semibold text-[#101719]"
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
    </>
  );
}
