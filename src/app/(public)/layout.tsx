import type { ReactNode } from 'react';
import Link from 'next/link';
import { Brand, Header } from './navigation';
import './public.css';

const footerColumns = [
  {
    title: 'Platform',
    items: [
      ['/', 'Beranda'],
      ['/#permasalahan', 'Permasalahan'],
      ['/#solusi', 'Solusi AgriNara'],
      ['/#cara-kerja', 'Cara Kerja'],
      ['/#faq', 'Pertanyaan Umum'],
    ],
  },
  {
    title: 'Akses & Peran',
    items: [
      ['/login', 'Masuk ke Akun'],
      ['/register?kind=company', 'Daftar Perusahaan'],
      ['/register?kind=supplier', 'Daftar Kios Mitra'],
    ],
  },
  {
    title: 'Perusahaan & Legal',
    items: [
      ['/tentang', 'Tentang Kami'],
      ['/privasi', 'Kebijakan Privasi'],
      ['/ketentuan', 'Syarat dan Ketentuan'],
    ],
  },
] as const;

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
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <Brand />
              <p>
                Platform contract farming terintegrasi untuk memantau budidaya,
                mengelola modal virtual dengan Escrow Guard, dan menyelaraskan
                pengadaan bersama kios mitra.
              </p>
            </div>

            {footerColumns.map(({ title, items }) => (
              <div key={title} className="footer-col">
                <h3>{title}</h3>
                <ul>
                  {items.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} AgriNara. Hak cipta dilindungi.</p>
            <p>Ekosistem Kemitraan Pertanian Indonesia</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
