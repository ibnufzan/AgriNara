'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  BarChart3, Building2, ChevronUp, CircleHelp, Coins, FileText, HardHat,
  House, Leaf, LogOut, Menu, Settings, ShoppingCart, Sparkles,
  Store, UsersRound, X,
} from 'lucide-react';
import { AgriNaraLogo } from '@/components/brand-logo';
import { SidebarAvatar } from '@/components/sidebar-avatar';
import { useFastNav } from '@/features/operations/use-fast-nav';
import { logout } from '@/server/auth/actions';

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
  avatarUrl,
}: {
  root: string;
  company: string;
  avatarUrl?: string | null;
}) {
  const pathname = usePathname();
  const view = useSearchParams().get('view');
  const [open, setOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const orgMenuRef = useRef<HTMLDivElement>(null);
  const orgTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!orgMenuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (
        orgMenuRef.current &&
        !orgMenuRef.current.contains(event.target as Node)
      ) {
        setOrgMenuOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOrgMenuOpen(false);
        orgTriggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [orgMenuOpen]);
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
    <>
      <div className="dash-mobile-bar">
        <button
          type="button"
          className="dash-mobile-trigger"
          aria-label={open ? 'Tutup menu perusahaan' : 'Buka menu perusahaan'}
          aria-controls="company-navigation"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <Link href={root} className="dash-mobile-brand" aria-label="Beranda AgriNara">
          <AgriNaraLogo size={26} className="shrink-0" />
          <span>AgriNara</span>
        </Link>
      </div>
      {open && (
        <div
          className="dash-drawer-backdrop"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className="company-sidebar" data-open={open}>
        <div className="company-brand-row">
          <Link href={root} className="company-brand" aria-label="Beranda AgriNara">
            <AgriNaraLogo size={32} className="shrink-0" />
            AgriNara
          </Link>
          <button
            type="button"
            aria-label="Tutup menu perusahaan"
            aria-controls="company-navigation"
            aria-expanded={open}
            onClick={() => setOpen(false)}
          >
            <X size={21} />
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
      <div className="company-sidebar-org-wrap" ref={orgMenuRef}>
        {orgMenuOpen && (
          <div
            className="company-sidebar-org-menu"
            role="menu"
            aria-label={'Menu akun ' + company}
          >
            <Link
              href={root + '/partners?view=settings'}
              role="menuitem"
              onMouseEnter={() => warm(root + '/partners?view=settings')}
              onFocus={() => warm(root + '/partners?view=settings')}
              onClick={() => {
                const href = root + '/partners?view=settings';
                if (href !== currentFull) {
                  setPendingTarget({ from: currentFull, target: href });
                  markNavigating(href);
                }
                setOrgMenuOpen(false);
                setOpen(false);
              }}
            >
              <Settings size={15} aria-hidden="true" />
              <span>Profil perusahaan</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="company-sidebar-org-logout"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </form>
          </div>
        )}
        <button
          ref={orgTriggerRef}
          type="button"
          className="company-sidebar-org"
          aria-haspopup="menu"
          aria-expanded={orgMenuOpen}
          aria-label={'Menu akun ' + company}
          onClick={() => setOrgMenuOpen((prev) => !prev)}
        >
          <span className="company-sidebar-org-icon overflow-hidden">
            <SidebarAvatar
              src={avatarUrl}
              fallback={<Building2 size={19} aria-hidden />}
            />
          </span>
          <span className="company-sidebar-org-name">
            <strong title={company}>{company}</strong>
            <small>Perusahaan</small>
          </span>
          <ChevronUp
            size={15}
            aria-hidden
            className={
              orgMenuOpen
                ? 'company-sidebar-org-chevron is-open'
                : 'company-sidebar-org-chevron'
            }
          />
        </button>
      </div>
    </aside>
    </>
  );
}
