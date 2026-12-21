'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useFastNav } from '@/features/operations/use-fast-nav';
import {
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileCheck2,
  HelpCircle,
  History,
  LayoutGrid,
  Menu,
  Settings,
  Sprout,
  Users,
  X,
} from 'lucide-react';

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutGrid;
  exact?: boolean;
  badge?: number;
};

export function OfficerNav({
  companyId,
  officerName,
  pendingReports,
  pendingApprovals,
}: {
  companyId: string;
  officerName: string;
  pendingReports: number;
  pendingApprovals: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const root = `/officer/${companyId}`;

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

  const groups: Array<{ label: string; items: NavItem[] }> = [
    {
      label: 'Utama',
      items: [{ href: root, label: 'Ringkasan', icon: LayoutGrid, exact: true }],
    },
    {
      label: 'Monitoring',
      items: [
        { href: root + '/farmers', label: 'Petani Binaan', icon: Users },
        {
          href: root + '/monitoring',
          label: 'Monitoring Budidaya',
          icon: Sprout,
        },
        {
          href: root + '/inspections',
          label: 'Jadwal Inspeksi',
          icon: CalendarDays,
        },
      ],
    },
    {
      label: 'Operasional',
      items: [
        {
          href: root + '/verifications',
          label: 'Verifikasi Laporan',
          icon: ClipboardCheck,
          badge: pendingReports,
        },
        {
          href: root + '/approvals',
          label: 'Persetujuan Pengadaan',
          icon: FileCheck2,
          badge: pendingApprovals,
        },
        { href: root + '/ai-insights', label: 'Insight AI', icon: Compass },
        { href: root + '/activity', label: 'Riwayat', icon: History },
      ],
    },
    {
      label: 'Sistem',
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

  const initials =
    officerName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PL';

  return (
    <aside
      className="officer-sidebar"
      data-open={open ? 'true' : 'false'}
      aria-label="Menu utama petugas lapangan"
    >
      <div className="officer-brand-row">
        <Link href={root} className="officer-brand">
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

      {groups.map((group) => (
        <div key={group.label}>
          <div className="officer-nav-group">{group.label}</div>
          <nav aria-label={group.label}>
            {group.items.map(({ href, label, icon: Icon, exact, badge }) => {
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
                  <Icon size={18} aria-hidden="true" />
                  <span className="truncate">{label}</span>
                  {typeof badge === 'number' && badge > 0 && (
                    <span className="officer-nav-badge">{badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      ))}

      <div className="officer-sidebar-scenery" aria-hidden="true" />

      <Link
        href={root + '/profile'}
        prefetch
        className="officer-sidebar-org"
        onMouseEnter={() => warm(root + '/profile')}
        onFocus={() => warm(root + '/profile')}
        onClick={() => {
          markNavigating(root + '/profile');
          setOpen(false);
        }}
      >
        <span className="officer-sidebar-org-icon" aria-hidden="true">
          {initials}
        </span>
        <span className="officer-sidebar-org-name">
          <strong className="block truncate text-white">{officerName}</strong>
          <small className="block">Petugas Lapangan</small>
        </span>
        <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </aside>
  );
}
