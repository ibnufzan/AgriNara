'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  BarChart3, Building2, ChevronRight, CircleHelp, Coins, FileText, HardHat,
  House, Leaf, Menu, Settings, ShoppingCart, Sparkles, Store, UsersRound, X,
} from 'lucide-react';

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
    ['Bantuan', '/faq', CircleHelp],
    ['Pengaturan', '/partners?view=settings', Settings],
  ]],
] as const;

export function CompanyNavigation({
  root,
  company,
}: {
  root: string;
  company: string;
}) {
  const pathname = usePathname();
  const view = useSearchParams().get('view');
  const [open, setOpen] = useState(false);
  return (
    <aside className="company-sidebar">
      <div className="company-brand-row">
        <Link href={root} className="company-brand" aria-label="Beranda AgriNara">
          <span className="company-brand-mark" aria-hidden /> AgriNara
        </Link>
        <button
          type="button"
          aria-label={open ? 'Tutup menu perusahaan' : 'Buka menu perusahaan'}
          aria-controls="company-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={21} /> : <Menu size={21} />}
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
              const [page, queryView] = target.split('?view=');
              const active = queryView
                ? pathname === root + page && view === queryView
                : pathname === root + page ||
                  Boolean(page && pathname.startsWith(root + page + '/'));
              return (
                <Link
                  key={target}
                  href={target === '/faq' ? target : root + target}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                >
                  <Icon aria-hidden /><span>{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="company-sidebar-scenery" aria-hidden />
      <Link
        className="company-sidebar-org"
        href={root + '/partners?view=settings'}
        aria-label={'Buka profil perusahaan ' + company}
        onClick={() => setOpen(false)}
      >
        <span className="company-sidebar-org-icon">
          <Building2 size={24} aria-hidden />
        </span>
        <span className="company-sidebar-org-name">
          <strong>{company}</strong><small>Perusahaan / Pabrik</small>
        </span>
        <ChevronRight size={17} aria-hidden />
      </Link>
    </aside>
  );
}
