'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  FileText,
  History,
  Home,
  Menu,
  PencilLine,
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
  pendingContracts,
  revisionReports,
  activeVouchers,
  unreadCount,
}: {
  pendingContracts: number;
  revisionReports: number;
  activeVouchers: number;
  unreadCount: number;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const root = '/farmer/dashboard';

  useEffect(() => {
    if (!drawerOpen) return;
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        triggerRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const groups: Array<{ heading: string; items: NavItem[] }> = [
    {
      heading: 'Utama',
      items: [
        { href: root, label: 'Beranda', icon: Home, exact: true },
        {
          href: root + '/reports',
          label: 'Laporan progres',
          icon: PencilLine,
          badge: revisionReports,
        },
        {
          href: root + '/vouchers',
          label: 'Voucher',
          icon: Ticket,
          badge: activeVouchers,
        },
        {
          href: root + '/notifications',
          label: 'Notifikasi',
          icon: Bell,
          badge: unreadCount,
        },
      ],
    },
    {
      heading: 'Kemitraan',
      items: [
        {
          href: root + '/contracts',
          label: 'Kontrak saya',
          icon: FileText,
          badge: pendingContracts,
        },
        {
          href: root + '/schedule',
          label: 'Jadwal budidaya',
          icon: CalendarDays,
        },
        { href: root + '/escrow', label: 'Modal saya', icon: Wallet },
        { href: root + '/history', label: 'Riwayat', icon: History },
        { href: root + '/profile', label: 'Profil', icon: UserRound },
      ],
    },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact
      ? pathname === href
      : pathname === href || pathname.startsWith(href + '/');

  const menuBadgeTotal = pendingContracts + unreadCount;

  const renderGroups = (onSelect?: () => void) => (
    <div className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.heading} className="space-y-1">
          <div className="px-3 pb-1 text-xs font-medium text-[#52685e]">
            {group.heading}
          </div>
          {group.items.map(({ href, label, icon: Icon, exact, badge }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                onClick={onSelect}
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
                      px-1.5 text-xs font-semibold text-[#815007] tabular-nums"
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
    </div>
  );

  return (
    <>
      {/* Desktop sidebar nav */}
      <nav
        aria-label="Menu petani"
        className="hidden max-[760px]:!hidden min-[1001px]:!block"
      >
        {renderGroups()}
      </nav>

      {/* Mobile & tablet fixed bottom bar */}
      <div
        role="navigation"
        aria-label="Navigasi cepat petani"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t
          border-[#dfe7e1] bg-white px-2 pb-[calc(6px+env(safe-area-inset-bottom))]
          pt-1.5 shadow-[0_-4px_18px_rgba(17,62,48,0.06)] min-[1001px]:hidden"
      >
        <Link
          href={root}
          aria-current={isActive(root, true) ? 'page' : undefined}
          className={
            'relative flex min-h-[48px] cursor-pointer flex-col items-center ' +
            'justify-center gap-0.5 rounded-[10px] text-xs hover:no-underline ' +
            (isActive(root, true)
              ? 'bg-[#e9f4e8] font-semibold text-[#113e30]'
              : 'font-medium text-[#52685e]')
          }
        >
          <Home size={19} aria-hidden="true" />
          <span>Beranda</span>
        </Link>

        <Link
          href={root + '/reports'}
          aria-current={isActive(root + '/reports') ? 'page' : undefined}
          className={
            'relative flex min-h-[48px] cursor-pointer flex-col items-center ' +
            'justify-center gap-0.5 rounded-[10px] text-xs hover:no-underline ' +
            (isActive(root + '/reports')
              ? 'bg-[#e9f4e8] font-semibold text-[#113e30]'
              : 'font-medium text-[#52685e]')
          }
        >
          {revisionReports > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-[calc(50%-16px)] top-1.5 h-2 w-2
                rounded-full bg-[#b91c1c]"
            />
          )}
          <PencilLine size={19} aria-hidden="true" />
          <span>Laporan</span>
        </Link>

        <Link
          href={root + '/vouchers'}
          aria-current={isActive(root + '/vouchers') ? 'page' : undefined}
          className={
            'relative flex min-h-[48px] cursor-pointer flex-col items-center ' +
            'justify-center gap-0.5 rounded-[10px] text-xs hover:no-underline ' +
            (isActive(root + '/vouchers')
              ? 'bg-[#e9f4e8] font-semibold text-[#113e30]'
              : 'font-medium text-[#52685e]')
          }
        >
          {activeVouchers > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-[calc(50%-16px)] top-1.5 h-2 w-2
                rounded-full bg-[#d97706]"
            />
          )}
          <Ticket size={19} aria-hidden="true" />
          <span>Voucher</span>
        </Link>

        <button
          ref={triggerRef}
          type="button"
          aria-expanded={drawerOpen}
          aria-controls="farmer-menu-sheet"
          onClick={() => setDrawerOpen((prev) => !prev)}
          className={
            'relative flex min-h-[48px] cursor-pointer flex-col items-center ' +
            'justify-center gap-0.5 rounded-[10px] text-xs ' +
            (drawerOpen
              ? 'bg-[#e9f4e8] font-semibold text-[#113e30]'
              : 'font-medium text-[#52685e]')
          }
        >
          {menuBadgeTotal > 0 && (
            <span
              aria-hidden="true"
              className="absolute right-[calc(50%-16px)] top-1.5 h-2 w-2
                rounded-full bg-[#d97706]"
            />
          )}
          {drawerOpen ? (
            <X size={19} aria-hidden="true" />
          ) : (
            <Menu size={19} aria-hidden="true" />
          )}
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile & tablet slide-up sheet */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40
            min-[1001px]:hidden"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setDrawerOpen(false);
              triggerRef.current?.focus();
            }
          }}
        >
          <div
            id="farmer-menu-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Semua menu petani"
            className="max-h-[80dvh] overflow-y-auto rounded-t-[20px]
              border-t border-[#dfe7e1] bg-white p-5
              pb-[calc(20px+env(safe-area-inset-bottom))]"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#dfe7e1] pb-3">
              <strong className="text-base text-[#113e30]">
                Menu petani mitra
              </strong>
              <button
                ref={closeRef}
                type="button"
                aria-label="Tutup menu"
                onClick={() => {
                  setDrawerOpen(false);
                  triggerRef.current?.focus();
                }}
                className="flex min-h-[44px] min-w-[44px] cursor-pointer
                  items-center justify-center rounded-[10px] border
                  border-[#c6d6cc] bg-white text-[#113e30]"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <nav
              aria-label="Daftar lengkap menu petani"
              className="max-[760px]:!flex max-[760px]:!flex-col"
            >
              {renderGroups(() => setDrawerOpen(false))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
