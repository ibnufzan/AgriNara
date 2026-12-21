'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3, Building2, ChevronRight, CircleHelp, Coins, FileText, HardHat,
  House, Leaf, Menu, Settings, ShoppingCart, Sparkles, Sprout, Store,
  UsersRound, X,
} from 'lucide-react';
import { useFastNav } from '@/features/operations/use-fast-nav';

const groups = [
  ['Utama', [['Ringkasan', '', House]]],
  ['Kemitraan', [
    ['Kontrak Kemitraan', '/contracts', FileText],
    ['Petani Mitra', '/partners?view=farmers', UsersRound],
    ['Petugas Lapangan', '/partners?view=officers', HardHat],
  ]],
  ['Operasional', [
    ['Monitoring Budidaya', '/operations?view=monitoring', Leaf],
    ['Modal Kemitraan', '/escrow', Coins],
    ['Pengadaan', '/operations?view=procurement', ShoppingCart],
    ['Kios Mitra', '/partners?view=suppliers', Store],
  ]],
  ['Analitik & Sistem', [
    ['AI Command Center', '/activity', Sparkles],
    ['Laporan', '/reports', BarChart3],
  ]],
  ['', [
    ['Bantuan', '/help', CircleHelp],
    ['Pengaturan', '/partners?view=settings', Settings],
  ]],
] as const;

export function CompanyNavigation({
  root,
  company,
}: {
  root: string;
  company: string;
}) {
  const pathname = usePathname();
  const view = useSearchParams().get('view');
  const [open, setOpen] = useState(false);
  const currentFull = view ? `${pathname}?view=${view}` : pathname;
  const allHrefs = groups.flatMap(([, links]) =>
    links.map(([, target]) => root + target),
  );
  const { warm, markNavigating } = useFastNav(currentFull, allHrefs);
  const [pendingTarget, setPendingTarget] = useState<{
    from: string;
    target: string;
  } | null>(null);
  const activeFull =
    pendingTarget && pendingTarget.from === currentFull
      ? pendingTarget.target
      : currentFull;
  const [activePathname, activeQueryView] = activeFull.split('?view=');

  return (
    <aside className="company-sidebar">
      <div className="company-brand-row">
        <Link href={root} prefetch className="company-brand" aria-label="Beranda AgriNara">
          <Sprout
            aria-hidden="true"
            strokeWidth={2.4}
            size={32}
            className="shrink-0 text-[#d1f787]"
          />
          AgriNara
        </Link>
        <button
          type="button"
          aria-label={open ? 'Tutup menu perusahaan' : 'Buka menu perusahaan'}
          aria-controls="company-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      <nav
        id="company-navigation"
        aria-label="Menu perusahaan"
        data-open={open}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpen(false);
            event.currentTarget.previousElementSibling
              ?.querySelector('button')?.focus();
          }
        }}
      >
        {groups.map(([name, links]) => (
          <div key={name} className="company-nav-group">
            {name && <p>{name}</p>}
            {links.map(([label, target, Icon]) => {
              const href = root + target;
              const [page, queryView] = target.split('?view=');
              const active = queryView
                ? activePathname === root + page &&
                  (activeQueryView === queryView ||
                    (!activeQueryView &&
                      ((page === '/partners' && queryView === 'farmers') ||
                        (page === '/operations' &&
                          queryView === 'monitoring'))))
                : activePathname === root + page ||
                  Boolean(page && activePathname.startsWith(root + page + '/'));
              return (
                <Link
                  key={target}
                  href={href}
                  prefetch
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => warm(href)}
                  onFocus={() => warm(href)}
                  onTouchStart={() => warm(href)}
                  onClick={() => {
                    if (href !== currentFull) {
                      setPendingTarget({ from: currentFull, target: href });
                      markNavigating(href);
                    }
                    setOpen(false);
                  }}
                >
                  <Icon aria-hidden /><span>{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="company-sidebar-scenery" aria-hidden />
      <Link
        className="company-sidebar-org"
        href={root + '/partners?view=settings'}
        prefetch
        aria-label={'Buka profil perusahaan ' + company}
        onMouseEnter={() => warm(root + '/partners?view=settings')}
        onFocus={() => warm(root + '/partners?view=settings')}
        onClick={() => {
          const href = root + '/partners?view=settings';
          if (href !== currentFull) {
            setPendingTarget({ from: currentFull, target: href });
            markNavigating(href);
          }
          setOpen(false);
        }}
      >
        <span className="company-sidebar-org-icon">
          <Building2 size={24} aria-hidden />
        </span>
        <span className="company-sidebar-org-name">
          <strong>{company}</strong><small>Perusahaan / Pabrik</small>
        </span>
        <ChevronRight size={17} aria-hidden />
      </Link>
    </aside>
  );
}
