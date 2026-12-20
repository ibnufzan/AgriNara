'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  CalendarDays,
  CheckSquare,
  History,
  LayoutGrid,
  Menu,
  ShieldCheck,
  Sprout,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
  exact?: boolean;
  badge?: number;
  statusTag?: string;
};

export function OfficerNav({
  companyId,
  pendingReports,
  pendingApprovals,
  unreadCount,
}: {
  companyId: string;
  pendingReports: number;
  pendingApprovals: number;
  unreadCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const root = '/officer/' + companyId;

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
          href: root + '/verifications',
          label: 'Pusat verifikasi',
          icon: ShieldCheck,
          badge: pendingReports,
        },
        {
          href: root + '/approvals',
          label: 'Persetujuan pengadaan',
          icon: CheckSquare,
          badge: pendingApprovals,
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
      heading: 'Binaan dan kebun',
      items: [
        { href: root + '/farmers', label: 'Petani binaan', icon: UsersRound },
        {
          href: root + '/monitoring',
          label: 'Monitoring kebun',
          icon: Sprout,
        },
        {
          href: root + '/activity',
          label: 'Riwayat aktivitas',
          icon: History,
        },
        { href: root + '/profile', label: 'Profil', icon: UserRound },
      ],
    },
    {
      heading: 'Segera hadir',
      items: [
        {
          href: root + '/inspections',
          label: 'Jadwal inspeksi',
          icon: CalendarDays,
          statusTag: 'P1',
        },
        {
          href: root + '/ai-insights',
          label: 'AI Insights',
          icon: Activity,
          statusTag: 'P1',
        },
      ],
    },
  ];

  const totalActionCount = pendingReports + pendingApprovals + unreadCount;

  return (
    <div>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="officer-nav-list"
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
          <span>Menu petugas</span>
        </span>
        {totalActionCount > 0 && (
          <span
            className="inline-flex h-5 min-w-[20px] items-center
              justify-center rounded-full bg-[#fff1ca] px-1.5 text-xs
              font-semibold text-[#815007] tabular-nums"
          >
            {totalActionCount}
          </span>
        )}
      </button>

      <nav
        id="officer-nav-list"
        aria-label="Petugas lapangan"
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
              ({ href, label, icon: Icon, exact, badge, statusTag }) => {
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
                        aria-label={`${badge} belum selesai`}
                      >
                        {badge}
                      </span>
                    )}
                    {statusTag && (
                      <span
                        className="ml-auto rounded bg-[#eef1f3] px-1.5 py-0.5
                          text-xs font-medium text-[#52685e]"
                      >
                        {statusTag}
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
