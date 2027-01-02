'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useFastNav } from '@/features/operations/use-fast-nav';
import { AgriNaraLogo } from '@/components/brand-logo';
import { SidebarAvatar } from '@/components/sidebar-avatar';
import { logout } from '@/server/auth/actions';
import {
  ChevronUp,
  ClipboardList,
  FileText,
  HelpCircle,
  History,
  Home,
  LogOut,
  Menu,
  Settings,
  Sprout,
  Ticket,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
  badge?: number;
};

export function FarmerNav({
  farmerName,
  avatarUrl,
  pendingContracts,
  revisionReports,
  activeVouchers,
}: {
  farmerName: string;
  avatarUrl?: string | null;
  pendingContracts: number;
  revisionReports: number;
  activeVouchers: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const orgMenuRef = useRef<HTMLDivElement>(null);
  const orgTriggerRef = useRef<HTMLButtonElement>(null);
  const root = '/farmer/dashboard';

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
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [orgMenuOpen]);

  const groups: Array<{ label: string; items: NavItem[] }> = [
    {
      label: 'Utama',
      items: [{ href: root, label: 'Beranda', icon: Home, exact: true }],
    },
    {
      label: 'Budidaya',
      items: [
        {
          href: root + '/contracts',
          label: 'Kontrak Kemitraan',
          icon: FileText,
          badge: pendingContracts,
        },
        { href: root + '/schedule', label: 'Budidaya', icon: Sprout },
        {
          href: root + '/reports',
          label: 'Laporan Budidaya',
          icon: ClipboardList,
          badge: revisionReports,
        },
      ],
    },
    {
      label: 'Modal & Voucher',
      items: [
        { href: root + '/escrow', label: 'Modal Kemitraan', icon: Wallet },
        {
          href: root + '/vouchers',
          label: 'Voucher',
          icon: Ticket,
          badge: activeVouchers,
        },
        { href: root + '/history', label: 'Riwayat', icon: History },
      ],
    },
    {
      label: '',
      items: [
        { href: root + '/help', label: 'Bantuan', icon: HelpCircle },
        { href: root + '/profile', label: 'Pengaturan', icon: Settings },
      ],
    },
  ];

  const { warm, isActive, markNavigating } = useFastNav(
    pathname,
    groups.flatMap((group) => group.items.map((item) => item.href)),
  );

  return (
    <>
      <div className="dash-mobile-bar">
        <button
          ref={toggleRef}
          type="button"
          className="dash-mobile-trigger"
          aria-label={open ? 'Tutup menu petani' : 'Buka menu petani'}
          aria-controls="farmer-navigation"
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
      <aside className="farmer-sidebar" data-open={open}>
        <div className="farmer-brand-row">
          <Link href={root} className="farmer-brand" aria-label="Beranda AgriNara">
            <AgriNaraLogo size={32} className="shrink-0" />
            AgriNara
          </Link>
          <button
            type="button"
            aria-label="Tutup menu petani"
            aria-controls="farmer-navigation"
            aria-expanded={open}
            onClick={() => setOpen(false)}
          >
            <X size={21} aria-hidden="true" />
          </button>
        </div>

      <nav
        id="farmer-navigation"
        aria-label="Menu petani"
        data-open={open}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setOpen(false);
            toggleRef.current?.focus();
          }
        }}
      >
        {groups.map((group) => (
          <div key={group.label || 'other'} className="farmer-nav-group">
            {group.label && <p>{group.label}</p>}
            {group.items.map(({ href, label, icon: Icon, exact, badge }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => warm(href)}
                  onFocus={() => warm(href)}
                  onTouchStart={() => warm(href)}
                  onClick={() => {
                    markNavigating(href);
                    setOpen(false);
                  }}
                >
                  <Icon aria-hidden="true" />
                  <span className="truncate">{label}</span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span
                      className="farmer-nav-badge"
                      aria-label={`${badge} perlu perhatian`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="farmer-sidebar-scenery" aria-hidden="true" />

      <div className="farmer-sidebar-org-wrap" ref={orgMenuRef}>
        {orgMenuOpen && (
          <div
            className="farmer-sidebar-org-menu"
            role="menu"
            aria-label={'Menu akun ' + farmerName}
          >
            <Link
              href={root + '/profile'}
              role="menuitem"
              onMouseEnter={() => warm(root + '/profile')}
              onFocus={() => warm(root + '/profile')}
              onClick={() => {
                markNavigating(root + '/profile');
                setOrgMenuOpen(false);
                setOpen(false);
              }}
            >
              <Settings size={15} aria-hidden="true" />
              <span>Profil petani</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="farmer-sidebar-org-logout"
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
          className="farmer-sidebar-org"
          aria-haspopup="menu"
          aria-expanded={orgMenuOpen}
          aria-label={'Menu akun ' + farmerName}
          onClick={() => setOrgMenuOpen((prev) => !prev)}
        >
          <span
            className="farmer-sidebar-org-icon overflow-hidden"
            aria-hidden="true"
          >
            <SidebarAvatar src={avatarUrl} fallback={<UserRound size={18} />} />
          </span>
          <span className="farmer-sidebar-org-name">
            <strong title={farmerName}>{farmerName}</strong>
            <small>Petani Mitra</small>
          </span>
          <ChevronUp
            size={15}
            aria-hidden="true"
            className={
              orgMenuOpen
                ? 'farmer-sidebar-org-chevron is-open'
                : 'farmer-sidebar-org-chevron'
            }
          />
        </button>
      </div>
    </aside>
    </>
  );
}
