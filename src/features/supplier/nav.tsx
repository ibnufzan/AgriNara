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
  HelpCircle,
  History,
  Home,
  Layers,
  LogOut,
  Menu,
  Package,
  Settings,
  Store,
  TicketCheck,
  Wallet,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  title?: string;
  icon: typeof Home;
  exact?: boolean;
  badge?: number;
  badgeAria?: string;
};

export function SupplierNav({
  supplierName,
  avatarUrl,
  pendingOrders,
  readyForHandover,
  lowStockCount,
}: {
  supplierName: string;
  avatarUrl?: string | null;
  pendingOrders: number;
  readyForHandover: number;
  lowStockCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const orgMenuRef = useRef<HTMLDivElement>(null);
  const orgTriggerRef = useRef<HTMLButtonElement>(null);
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
      items: [{ href: root, label: 'Ringkasan', icon: Home, exact: true }],
    },
    {
      label: 'Produk & Stok',
      items: [
        { href: root + '/catalog', label: 'Katalog Produk', icon: Package },
        {
          href: root + '/inventory',
          label: 'Persediaan',
          icon: Layers,
          badge: lowStockCount,
          badgeAria: 'produk stok menipis atau habis',
        },
      ],
    },
    {
      label: 'Transaksi',
      items: [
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
          label: 'Penyelesaian',
          title: 'Penyelesaian Pembayaran',
          icon: Wallet,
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
          ref={triggerRef}
          type="button"
          className="dash-mobile-trigger"
          aria-expanded={open}
          aria-controls="supplier-nav-list"
          aria-label={open ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          onClick={() => setOpen((prev) => !prev)}
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <Link href={root} className="dash-mobile-brand">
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
      <aside
        className="supplier-sidebar"
        data-open={open}
        aria-label="Menu utama kios tani"
      >
        <div className="supplier-brand-row">
          <Link href={root} className="supplier-brand">
            <AgriNaraLogo size={32} className="shrink-0" />
            <span>AgriNara</span>
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="supplier-nav-list"
            aria-label="Tutup menu navigasi"
            onClick={() => setOpen(false)}
          >
            <X size={21} aria-hidden="true" />
          </button>
        </div>

      <nav
        id="supplier-nav-list"
        data-open={open}
        aria-label="Navigasi kios tani"
      >
        {groups.map((group) => (
          <div key={group.label || 'other'} className="supplier-nav-group">
            {group.label && <p>{group.label}</p>}
            {group.items.map(
              ({ href, label, title, icon: Icon, exact, badge, badgeAria }) => {
                const active = isActive(href, exact);
                return (
                  <Link
                    key={href}
                    href={href}
                    title={title}
                    onMouseEnter={() => warm(href)}
                    onFocus={() => warm(href)}
                    onTouchStart={() => warm(href)}
                    onClick={() => {
                      markNavigating(href);
                      setOpen(false);
                    }}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={20} aria-hidden="true" />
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
              },
            )}
          </div>
        ))}
      </nav>

      <div className="supplier-sidebar-scenery" aria-hidden="true" />

      <div className="supplier-sidebar-org-wrap" ref={orgMenuRef}>
        {orgMenuOpen && (
          <div
            className="supplier-sidebar-org-menu"
            role="menu"
            aria-label={'Menu akun ' + supplierName}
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
              <span>Profil kios</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="supplier-sidebar-org-logout"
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
          className="supplier-sidebar-org"
          aria-haspopup="menu"
          aria-expanded={orgMenuOpen}
          aria-label={'Menu akun ' + supplierName}
          onClick={() => setOrgMenuOpen((prev) => !prev)}
        >
          <span
            className="supplier-sidebar-org-icon overflow-hidden"
            aria-hidden="true"
          >
            <SidebarAvatar src={avatarUrl} fallback={<Store size={18} />} />
          </span>
          <span className="supplier-sidebar-org-name">
            <strong title={supplierName}>{supplierName}</strong>
            <small>Kios Mitra</small>
          </span>
          <ChevronUp
            size={15}
            aria-hidden="true"
            className={
              orgMenuOpen
                ? 'supplier-sidebar-org-chevron is-open'
                : 'supplier-sidebar-org-chevron'
            }
          />
        </button>
      </div>
    </aside>
    </>
  );
}
