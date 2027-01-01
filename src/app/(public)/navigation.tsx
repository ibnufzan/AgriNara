'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';

const links = [
  ['/', 'Beranda'],
  ['/#solusi', 'Solusi'],
  ['/#cara-kerja', 'Cara kerja'],
  ['/#faq', 'FAQ'],
  ['/tentang', 'Tentang kami'],
];

type NavSurface = 'top' | 'hero' | 'light';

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
  const isHome = path === '/';
  const [open, setOpen] = useState(false);
  const [surface, setSurface] = useState<NavSurface>('top');
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isHome) return;

    const update = () => {
      const hero = document.querySelector<HTMLElement>('.site .hero');
      const y = window.scrollY;
      let next: NavSurface = 'top';
      if (hero) {
        const heroBottom = hero.getBoundingClientRect().bottom;
        if (heroBottom <= 88) {
          next = 'light';
        } else if (y > 18) {
          next = 'hero';
        }
      } else if (y > 18) {
        next = 'light';
      }
      setSurface((prev) => (prev === next ? prev : next));
    };

    const frame = window.requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [isHome]);

  const headerClass = isHome
    ? [
        'mast',
        'overlay',
        surface === 'hero' ? 'is-hero-glass' : '',
        surface === 'light' ? 'is-light' : '',
        open ? 'is-menu-open' : '',
      ]
        .filter(Boolean)
        .join(' ')
    : ['mast', open ? 'is-menu-open' : ''].filter(Boolean).join(' ');

  return (
    <header
      className={headerClass}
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
                isHome && url.startsWith('/#')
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
