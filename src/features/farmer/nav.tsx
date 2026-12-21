'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { useFastNav } from '@/features/operations/use-fast-nav';
import {
  ChevronRight,
  ClipboardList,
  FileText,
  HelpCircle,
  History,
  Home,
  Menu,
  Settings,
  Sprout,
  Ticket,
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
  pendingContracts,
  revisionReports,
  activeVouchers,
}: {
  farmerName: string;
  pendingContracts: number;
  revisionReports: number;
  activeVouchers: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const root = '/farmer/dashboard';

  const items: NavItem[] = [
    { href: root, label: 'Beranda', icon: Home, exact: true },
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
    { href: root + '/escrow', label: 'Modal Kemitraan', icon: Wallet },
    {
      href: root + '/vouchers',
      label: 'Voucher',
      icon: Ticket,
      badge: activeVouchers,
    },
    { href: root + '/history', label: 'Riwayat', icon: History },
    { href: root + '/help', label: 'Bantuan', icon: HelpCircle },
    { href: root + '/profile', label: 'Pengaturan', icon: Settings },
  ];

  const { warm, isActive, markNavigating } = useFastNav(
    pathname,
    items.map((item) => item.href),
  );

  const initials = farmerName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside className="farmer-sidebar">
      <div className="farmer-brand-row">
        <Link href={root} className="farmer-brand" aria-label="Beranda AgriNara">
          <Sprout
            aria-hidden="true"
            strokeWidth={2.4}
            size={30}
            className="shrink-0 text-[#d1f787]"
          />
          AgriNara
        </Link>
        <button
          ref={toggleRef}
          type="button"
          aria-label={open ? 'Tutup menu petani' : 'Buka menu petani'}
          aria-controls="farmer-navigation"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? (
            <X size={21} aria-hidden="true" />
          ) : (
            <Menu size={21} aria-hidden="true" />
          )}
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
        {items.map(({ href, label, icon: Icon, exact, badge }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              prefetch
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
      </nav>

      <div className="farmer-sidebar-scenery" aria-hidden="true" />

      <Link
        className="farmer-sidebar-org"
        href={root + '/profile'}
        prefetch
        aria-label={'Buka profil ' + farmerName}
        onMouseEnter={() => warm(root + '/profile')}
        onFocus={() => warm(root + '/profile')}
        onClick={() => {
          markNavigating(root + '/profile');
          setOpen(false);
        }}
      >
        <span className="farmer-sidebar-org-icon" aria-hidden="true">
          {initials || 'PT'}
        </span>
        <span className="farmer-sidebar-org-name">
          <strong className="block truncate">{farmerName}</strong>
          <small>Petani Mitra</small>
        </span>
        <ChevronRight size={17} aria-hidden="true" />
      </Link>
    </aside>
  );
}
