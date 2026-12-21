'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useFastNav } from '@/features/operations/use-fast-nav';
import {
  ChevronRight,
  ClipboardList,
  HelpCircle,
  History,
  Home,
  Layers,
  Menu,
  Package,
  Settings,
  Sprout,
  TicketCheck,
  Wallet,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
  exact?: boolean;
  badge?: number;
  badgeAria?: string;
};

export function SupplierNav({
  ownerName,
  pendingOrders,
  readyForHandover,
  lowStockCount,
}: {
  ownerName: string;
  pendingOrders: number;
  readyForHandover: number;
  lowStockCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const root = '/supplier/dashboard';

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const items: NavItem[] = [
    { href: root, label: 'Ringkasan', icon: Home, exact: true },
    { href: root + '/catalog', label: 'Katalog Produk', icon: Package },
    {
      href: root + '/inventory',
      label: 'Persediaan',
      icon: Layers,
      badge: lowStockCount,
      badgeAria: 'produk stok menipis atau habis',
    },
    {
      href: root + '/orders',
      label: 'Pesanan',
      icon: ClipboardList,
      badge: pendingOrders,
      badgeAria: 'pesanan aktif perlu diproses',
    },
    {
      href: root + '/vouchers',
      label: 'Validasi Voucher',
      icon: TicketCheck,
      badge: readyForHandover,
      badgeAria: 'pesanan siap diserahkan',
    },
    {
      href: root + '/settlements',
      label: 'Penyelesaian Pembayaran',
      icon: Wallet,
    },
    { href: root + '/history', label: 'Riwayat', icon: History },
    { href: root + '/help', label: 'Bantuan', icon: HelpCircle },
    { href: root + '/profile', label: 'Pengaturan', icon: Settings },
  ];

  const { warm, isActive, markNavigating } = useFastNav(
    pathname,
    items.map((item) => item.href),
  );

  const initials =
    ownerName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'KS';

  return (
    <aside className="supplier-sidebar" aria-label="Menu utama kios tani">
      <div className="supplier-brand-row">
        <Link href={root} className="supplier-brand">
          <Sprout
            aria-hidden="true"
            strokeWidth={2.4}
            size={30}
            className="shrink-0 text-[#d1f787]"
          />
          <span>AgriNara</span>
        </Link>
        <button
          ref={triggerRef}
          type="button"
          aria-expanded={open}
          aria-controls="supplier-nav-list"
          aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      <nav
        id="supplier-nav-list"
        data-open={open ? 'true' : 'false'}
        aria-label="Navigasi kios tani"
      >
        {items.map(({ href, label, icon: Icon, exact, badge, badgeAria }) => {
          const active = isActive(href, exact);
          return (
            <Link
              key={href}
              href={href}
              prefetch
              onMouseEnter={() => warm(href)}
              onFocus={() => warm(href)}
              onTouchStart={() => warm(href)}
              onClick={() => {
                markNavigating(href);
                setOpen(false);
              }}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span className="truncate">{label}</span>
              {typeof badge === 'number' && badge > 0 && (
                <span
                  className="supplier-nav-badge"
                  aria-label={`${badge} ${badgeAria ?? 'memerlukan perhatian'}`}
                >
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="supplier-sidebar-scenery" aria-hidden="true" />

      <Link
        href={root + '/profile'}
        prefetch
        className="supplier-sidebar-org"
        onMouseEnter={() => warm(root + '/profile')}
        onFocus={() => warm(root + '/profile')}
        onClick={() => {
          markNavigating(root + '/profile');
          setOpen(false);
        }}
      >
        <span className="supplier-sidebar-org-icon" aria-hidden="true">
          {initials}
        </span>
        <span className="supplier-sidebar-org-name">
          <strong className="block truncate text-white">{ownerName}</strong>
          <small className="block">Pemilik Kios</small>
        </span>
        <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </aside>
  );
}
