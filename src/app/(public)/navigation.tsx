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
] as const;

const homeSections = [
  ['solusi', '/#solusi'],
  ['cara-kerja', '/#cara-kerja'],
  ['faq', '/#faq'],
] as const;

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
  const [activeHomeLink, setActiveHomeLink] = useState<string>('/');
  const [dashboardHref, setDashboardHref] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (
      typeof document === 'undefined' ||
      !document.cookie
        .split(';')
        .some((item) => item.trim() === 'agrinara_session=1')
    ) {
      return;
    }

    let cancelled = false;
    fetch('/api/v1/auth/me?optional=1', {
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { data?: { destination?: string } | null } | null) => {
        if (cancelled) return;
        const nextHref = body?.data?.destination;
        setDashboardHref(typeof nextHref === 'string' ? nextHref : null);
      })
      .catch(() => {
        if (!cancelled) setDashboardHref(null);
      });

    return () => {
      cancelled = true;
    };
  }, [path]);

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

      let nextActive = '/';
      if (y >= 40) {
        const threshold = Math.min(window.innerHeight * 0.32, 240);
        for (const [sectionId, sectionUrl] of homeSections) {
          const el = document.getElementById(sectionId);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= threshold) {
            nextActive = sectionUrl;
          }
        }
        const nearBottom =
          window.innerHeight + y >= document.documentElement.scrollHeight - 24;
        if (nearBottom && document.getElementById('faq')) {
          nextActive = '/#faq';
        }
      }
      setActiveHomeLink((prev) => (prev === nextActive ? prev : nextActive));
    };

    const frame = window.requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    window.addEventListener('hashchange', update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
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
              const isCurrent = isHome ? activeHomeLink === url : path === url;
              const ariaCurrent = isCurrent
                ? url.startsWith('/#')
                  ? 'location'
                  : 'page'
                : undefined;
              return (
                <Link
                  key={url}
                  aria-current={ariaCurrent}
                  href={href}
                  onClick={() => {
                    if (isHome && (url === '/' || url.startsWith('/#'))) {
                      setActiveHomeLink(url);
                      if (url === '/') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }
                  }}
                >
                  {title}
                </Link>
              );
            })}
          </div>
          <div className="actions">
            {dashboardHref ? (
              <Link href={dashboardHref} className="pill">
                Buka Dashboard <ArrowUpRight size={17} />
              </Link>
            ) : (
              <>
                <Link href="/login">Masuk</Link>
                <Link href="/register" className="pill">
                  Daftar <ArrowUpRight size={17} />
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
