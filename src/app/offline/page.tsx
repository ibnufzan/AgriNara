import type { Metadata } from 'next';
import Link from 'next/link';
import { WifiOff } from 'lucide-react';
import { OfflineRetryButton } from '@/components/pwa/offline-retry-button';

export const metadata: Metadata = {
  title: 'Sedang Offline',
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f8faf7] px-5 py-12 text-[#153127]">
      <section className="w-full max-w-md rounded-3xl border border-[#dce6dd] bg-white p-8 text-center shadow-[0_18px_40px_rgba(11,61,44,0.08)]">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf4ec] text-[#0b3d2c]">
          <WifiOff size={26} aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold tracking-wider text-[#15803d] uppercase">
          AgriNara
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0b3d2c]">
          Koneksi internet terputus
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4b6358]">
          Halaman ini membutuhkan jaringan internet agar data kontrak,
          laporan kebun, dan saldo tetap mutakhir. Periksa sinyal seluler
          atau Wi-Fi Anda lalu coba kembali.
        </p>
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <OfflineRetryButton />
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#cfe0d3] bg-white px-5 py-2.5 text-sm font-medium text-[#153127] transition hover:bg-[#f2f7f3]"
          >
            Ke Beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
