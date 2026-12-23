import type { ReactNode } from 'react';
import Link from 'next/link';
import { Brand, Header } from './navigation';
import './public.css';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-4"
        href="#utama"
      >
        Lewati navigasi
      </a>
      <Header />
      <main id="utama">{children}</main>
      <footer>
        <div className="wrap flex flex-wrap items-center justify-between gap-8">
          <Brand />
          <div className="flex flex-wrap gap-x-7 gap-y-4 text-sm">
            <Link href="/tentang">Tentang kami</Link>
            <Link href="/#faq">FAQ</Link>
            <Link href="/privasi">Kebijakan privasi</Link>
            <Link href="/ketentuan">Syarat dan ketentuan</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
