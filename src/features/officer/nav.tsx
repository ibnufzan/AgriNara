'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useFastNav } from '@/features/operations/use-fast-nav';
import { AgriNaraLogo } from '@/components/brand-logo';
import { SidebarAvatar } from '@/components/sidebar-avatar';
import { logout } from '@/server/auth/actions';
import {
  CalendarDays,
  ChevronUp,
  ClipboardCheck,
  Compass,
  FileCheck2,
  HardHat,
  HelpCircle,
  History,
  LayoutGrid,
  LogOut,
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
  avatarUrl,
  pendingReports,
  pendingApprovals,
}: {
  companyId: string;
  officerName: string;
  avatarUrl?: string | null;
  pendingReports: number;
  pendingApprovals: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const orgMenuRef = useRef<HTMLDivElement>(null);
  const orgTriggerRef = useRef<HTMLButtonElement>(null);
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
          label: 'Persetujuan',
          icon: FileCheck2,
          badge: pendingApprovals,
        },
        { href: root + '/ai-insights', label: 'Insight AI', icon: Compass },
        { href: root + '/activity', label: 'Riwayat', icon: History },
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
          aria-controls="officer-navigation"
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
        className="officer-sidebar"
        data-open={open}
        aria-label="Menu utama petugas lapangan"
      >
        <div className="officer-brand-row">
          <Link href={root} className="officer-brand">
            <AgriNaraLogo size={32} className="shrink-0" />
            <span>AgriNara</span>
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="officer-navigation"
            aria-label="Tutup menu navigasi"
            onClick={() => setOpen(false)}
          >
            <X size={21} aria-hidden="true" />
          </button>
        </div>

      <nav
        id="officer-navigation"
        aria-label="Menu petugas lapangan"
        data-open={open}
      >
        {groups.map((group) => (
          <div key={group.label || 'other'} className="officer-nav-group">
            {group.label && <p>{group.label}</p>}
            {group.items.map(({ href, label, icon: Icon, exact, badge }) => {
              const active = isActive(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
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
                    <span className="officer-nav-badge">{badge}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="officer-sidebar-scenery" aria-hidden="true" />

      <div className="officer-sidebar-org-wrap" ref={orgMenuRef}>
        {orgMenuOpen && (
          <div
            className="officer-sidebar-org-menu"
            role="menu"
            aria-label={'Menu akun ' + officerName}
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
              <span>Profil petugas</span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                role="menuitem"
                className="officer-sidebar-org-logout"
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
          className="officer-sidebar-org"
          aria-haspopup="menu"
          aria-expanded={orgMenuOpen}
          aria-label={'Menu akun ' + officerName}
          onClick={() => setOrgMenuOpen((prev) => !prev)}
        >
          <span
            className="officer-sidebar-org-icon overflow-hidden"
            aria-hidden="true"
          >
            <SidebarAvatar src={avatarUrl} fallback={<HardHat size={18} />} />
          </span>
          <span className="officer-sidebar-org-name">
            <strong title={officerName}>{officerName}</strong>
            <small>Petugas Lapangan</small>
          </span>
          <ChevronUp
            size={15}
            aria-hidden="true"
            className={
              orgMenuOpen
                ? 'officer-sidebar-org-chevron is-open'
                : 'officer-sidebar-org-chevron'
            }
          />
        </button>
      </div>
    </aside>
    </>
  );
}
