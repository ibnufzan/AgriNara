'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';

const links = [
  ['/', 'Beranda'],
  ['/#solusi', 'Solusi'],
  ['/#cara-kerja', 'Cara kerja'],
  ['/#faq', 'FAQ'],
  ['/tentang', 'Tentang kami'],
];

export function Brand() {
  return (
    <Link href="/" className="brand">
      <AgriNaraLogo size={34} />
      AgriNara
    </Link>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  return (
    <header
      className={path === '/' ? 'mast overlay' : 'mast'}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <div
        className="wrap topbar"
        onClick={(event) => {
          if ((event.target as Element).closest('a')) setOpen(false);
        }}
      >
        <Brand />
        <button
          ref={toggle}
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="navigation"
          aria-label={open ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="navigation"
          aria-label="Menu utama"
          className={open ? 'expanded' : ''}
        >
          <div className="links">
            {links.map(([url, title]) => {
              const href =
                path === '/' && url.startsWith('/#')
                  ? url.slice(1)
                  : url;
              return (
                <Link
                  key={url}
                  aria-current={path === url ? 'page' : undefined}
                  href={href}
                >
                  {title}
                </Link>
              );
            })}
          </div>
          <div className="actions">
            <Link href="/login">Masuk</Link>
            <Link href="/register" className="pill">
              Daftar <ArrowUpRight size={17} />
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
