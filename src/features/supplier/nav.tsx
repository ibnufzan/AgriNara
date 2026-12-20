'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ClipboardList,
  LayoutGrid,
  Menu,
  Package,
  Store,
  TicketCheck,
  Wallet,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
  exact?: boolean;
  badge?: number;
  badgeAria?: string;
};

export function SupplierNav({
  pendingOrders,
  readyForHandover,
  lowStockCount,
  unreadCount,
}: {
  pendingOrders: number;
  readyForHandover: number;
  lowStockCount: number;
  unreadCount: number;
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

  const groups: Array<{ heading: string; items: NavItem[] }> = [
    {
      heading: 'Operasional',
      items: [
        { href: root, label: 'Ringkasan', icon: LayoutGrid, exact: true },
        {
          href: root + '/orders',
          label: 'Pesanan masuk',
          icon: ClipboardList,
          badge: pendingOrders,
          badgeAria: 'pesanan aktif perlu diproses',
        },
        {
          href: root + '/vouchers',
          label: 'Validasi voucher',
          icon: TicketCheck,
          badge: readyForHandover,
          badgeAria: 'pesanan siap diserahkan',
        },
        {
          href: root + '/notifications',
          label: 'Notifikasi',
          icon: Bell,
          badge: unreadCount,
          badgeAria: 'notifikasi belum dibaca',
        },
      ],
    },
    {
      heading: 'Kios dan keuangan',
      items: [
        {
          href: root + '/inventory',
          label: 'Katalog & stok',
          icon: Package,
          badge: lowStockCount,
          badgeAria: 'produk stok menipis atau habis',
        },
        {
          href: root + '/settlements',
          label: 'Settlement virtual',
          icon: Wallet,
        },
        {
          href: root + '/profile',
          label: 'Profil kios',
          icon: Store,
        },
      ],
    },
  ];

  const totalAttention =
    pendingOrders + readyForHandover + lowStockCount + unreadCount;

  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="supplier-nav-list"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full cursor-pointer items-center
          justify-between rounded-[10px] border border-[#c6d6cc] bg-white px-3.5
          py-2 text-sm font-semibold text-[#113e30] min-[1001px]:hidden
          hover:bg-[#f5f8f5] active:bg-[#e9f4e8]"
      >
        <span className="flex items-center gap-2">
          {open ? (
            <X size={18} aria-hidden="true" />
          ) : (
            <Menu size={18} aria-hidden="true" />
          )}
          <span>Menu kios</span>
        </span>
        {totalAttention > 0 && (
          <span
            className="inline-flex h-5 min-w-[20px] items-center
              justify-center rounded-full bg-[#fff1ca] px-1.5 text-xs
              font-semibold text-[#815007] tabular-nums"
          >
            {totalAttention}
          </span>
        )}
      </button>

      <nav
        id="supplier-nav-list"
        aria-label="Navigasi kios"
        className={
          'mt-3 flex-col gap-5 overflow-visible whitespace-normal ' +
          'max-[760px]:!flex max-[760px]:!flex-col ' +
          'min-[1001px]:mt-0 min-[1001px]:flex ' +
          (open ? 'flex' : 'hidden')
        }
      >
        {groups.map((group) => (
          <div key={group.heading} className="space-y-1">
            <div className="px-3 pb-1 text-xs font-medium text-[#52685e]">
              {group.heading}
            </div>
            {group.items.map(
              ({ href, label, icon: Icon, exact, badge, badgeAria }) => {
                const active = exact
                  ? pathname === href
                  : pathname === href || pathname.startsWith(href + '/');
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={
                      'flex min-h-[44px] w-full cursor-pointer items-center ' +
                      'gap-2.5 rounded-[10px] px-3 py-2.5 text-sm ' +
                      'transition-colors hover:no-underline ' +
                      (active
                        ? 'border-l-[3px] border-[#15583c] bg-[#e9f4e8] pl-[9px] font-semibold text-[#113e30]'
                        : 'border-l-[3px] border-transparent font-medium text-[#113e30] hover:bg-[#f1f7f1] active:bg-[#e9f4e8]')
                    }
                  >
                    <Icon size={18} aria-hidden="true" className="shrink-0" />
                    <span className="truncate">{label}</span>
                    {typeof badge === 'number' && badge > 0 && (
                      <span
                        className="ml-auto inline-flex h-5 min-w-[20px]
                          items-center justify-center rounded-full bg-[#fff1ca]
                          px-1.5 text-xs font-semibold text-[#815007]
                          tabular-nums"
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
    </div>
  );
}
