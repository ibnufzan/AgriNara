'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileText,
  Package,
  PackageCheck,
  RotateCcw,
  ShoppingCart,
  Store,
  Ticket,
  UserCheck,
  Wallet,
  XCircle,
  type LucideIcon,
} from 'lucide-react';

export type NotificationItem = {
  id: string;
  kind: string;
  title: string;
  href: string;
  readAt: string | null;
  createdAt: string;
};

type FilterTab = 'all' | 'unread';

type KindVisual = {
  icon: LucideIcon;
  category: string;
  chipClass: string;
};

const KIND_VISUALS: Record<string, KindVisual> = {
  'contract.sent': {
    icon: FileText,
    category: 'Kontrak',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
  },
  'contract.accepted': {
    icon: FileText,
    category: 'Kontrak',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'contract.active': {
    icon: FileText,
    category: 'Kontrak',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'report.submitted': {
    icon: ClipboardList,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
  },
  'report.high_risk': {
    icon: AlertTriangle,
    category: 'Peringatan Risiko',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
  },
  'report.verified': {
    icon: ClipboardCheck,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'report.revised': {
    icon: RotateCcw,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
  },
  'report.rejected': {
    icon: XCircle,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
  },
  'procurement.pending': {
    icon: ShoppingCart,
    category: 'Pengadaan',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
  },
  'procurement.approved': {
    icon: CheckCircle2,
    category: 'Pengadaan',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'procurement.rejected': {
    icon: XCircle,
    category: 'Pengadaan',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
  },
  'procurement.revision': {
    icon: RotateCcw,
    category: 'Pengadaan',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
  },
  'order.created': {
    icon: Package,
    category: 'Pesanan',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
  },
  'order.confirmed': {
    icon: Package,
    category: 'Pesanan',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
  },
  'voucher.ready': {
    icon: Ticket,
    category: 'Voucher',
    chipClass: 'bg-[#f1ecfe] text-[#5935d6]',
  },
  'order.handover': {
    icon: PackageCheck,
    category: 'Serah Terima',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'order.settled': {
    icon: Wallet,
    category: 'Transaksi Virtual',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
  },
  'supplier.invited': {
    icon: Store,
    category: 'Kemitraan Kios',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
  },
  'supplier.approved': {
    icon: Store,
    category: 'Kemitraan Kios',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
  'activation.accepted': {
    icon: UserCheck,
    category: 'Akun Mitra',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
  },
};

const DEFAULT_VISUAL: KindVisual = {
  icon: Bell,
  category: 'Sistem',
  chipClass: 'bg-[#eaf7ee] text-[#08752a]',
};

const timestampFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

function formatWib(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${timestampFormatter.format(date).replace('.', ':')} WIB`;
}

export function NotificationsInbox({
  initialItems,
  companyId,
  emptyHint = 'Notifikasi akan muncul otomatis saat ada pembaruan kontrak, laporan kebun, atau pengadaan.',
  ariaLabel = 'Riwayat notifikasi',
}: {
  initialItems: NotificationItem[];
  companyId?: string;
  emptyHint?: string;
  ariaLabel?: string;
}) {
  const router = useRouter();
  const [items, setItems] = useState<NotificationItem[]>(initialItems);
  const [filter, setFilter] = useState<FilterTab>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyAll, setBusyAll] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const query = companyId ? `?companyId=${encodeURIComponent(companyId)}` : '';

  const unreadCount = useMemo(
    () => items.filter((item) => !item.readAt).length,
    [items],
  );

  const visibleItems = useMemo(
    () =>
      filter === 'unread' ? items.filter((item) => !item.readAt) : items,
    [items, filter],
  );

  async function handleMarkRead(id: string) {
    if (busyId || busyAll) return;
    setErrorText(null);
    setBusyId(id);
    const nowIso = new Date().toISOString();
    const previous = items;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, readAt: nowIso } : item,
      ),
    );
    try {
      const res = await fetch(`/api/v1/notifications/${id}/read${query}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.error?.message ?? 'Gagal menandai notifikasi sudah dibaca.',
        );
      }
      router.refresh();
    } catch (error) {
      setItems(previous);
      setErrorText(
        error instanceof Error
          ? error.message
          : 'Gagal menandai notifikasi sudah dibaca.',
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllRead() {
    if (busyAll || unreadCount === 0) return;
    setErrorText(null);
    setBusyAll(true);
    const nowIso = new Date().toISOString();
    const previous = items;
    setItems((prev) =>
      prev.map((item) =>
        item.readAt ? item : { ...item, readAt: nowIso },
      ),
    );
    try {
      const res = await fetch(`/api/v1/notifications/read-all${query}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.error?.message ??
            'Gagal menandai semua notifikasi sudah dibaca.',
        );
      }
      router.refresh();
    } catch (error) {
      setItems(previous);
      setErrorText(
        error instanceof Error
          ? error.message
          : 'Gagal menandai semua notifikasi sudah dibaca.',
      );
    } finally {
      setBusyAll(false);
    }
  }

  return (
    <section
      className="panel notif-inbox"
      aria-label={ariaLabel}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6eef3] px-4 py-3.5 sm:px-5">
        <div
          className="inline-flex rounded-xl border border-[#dce5f0] bg-[#f1f6f3] p-1"
          role="tablist"
          aria-label="Filter status notifikasi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            onClick={() => setFilter('all')}
            className={
              'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ' +
              (filter === 'all'
                ? 'bg-white text-[#101719] shadow-xs'
                : 'text-[#4c5f6e] hover:text-[#101719]')
            }
          >
            <span>Semua</span>
            <span className="rounded-full bg-[#e6efe9] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-[#2d4a3a]">
              {items.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'unread'}
            onClick={() => setFilter('unread')}
            className={
              'inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ' +
              (filter === 'unread'
                ? 'bg-white text-[#101719] shadow-xs'
                : 'text-[#4c5f6e] hover:text-[#101719]')
            }
          >
            <span>Belum dibaca</span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#118c27] px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={busyAll}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cde6d4] bg-[#f3fbf5] px-3 py-1.5 text-xs font-semibold text-[#08752a] transition hover:bg-[#e5f6ea] hover:no-underline disabled:opacity-60"
          >
            <CheckCheck size={15} aria-hidden="true" />
            <span>
              {busyAll ? 'Menyimpan...' : 'Tandai semua dibaca'}
            </span>
          </button>
        )}
      </div>

      {errorText && (
        <p
          role="alert"
          className="mx-4 mt-3 mb-0 rounded-xl border border-[#f5c7c7] bg-[#fff3f3] px-3 py-2 text-xs font-medium text-[#9f1d1d] sm:mx-5"
        >
          {errorText}
        </p>
      )}

      {!visibleItems.length ? (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
          <span
            className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eef7f1] text-[#08752a]"
            aria-hidden="true"
          >
            {filter === 'unread' ? (
              <CheckCheck size={20} />
            ) : (
              <Bell size={20} />
            )}
          </span>
          <p className="text-sm font-semibold text-[#101719]">
            {filter === 'unread'
              ? 'Semua notifikasi sudah dibaca.'
              : 'Belum ada notifikasi.'}
          </p>
          <p className="max-w-md text-xs leading-relaxed text-[#526575]">
            {filter === 'unread'
              ? 'Tidak ada pemberitahuan baru yang menunggu ditinjau.'
              : emptyHint}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#edf2f6]">
          {visibleItems.map((item) => {
            const visual = KIND_VISUALS[item.kind] ?? DEFAULT_VISUAL;
            const Icon = visual.icon;
            const isUnread = !item.readAt;
            const isRowBusy = busyId === item.id;

            return (
              <li
                key={item.id}
                className={
                  'flex items-center gap-3 px-4 py-3.5 transition-colors sm:px-5 ' +
                  (isUnread
                    ? 'bg-[#f6fcf8] hover:bg-[#eef9f1]'
                    : 'bg-white hover:bg-[#f9fbfc]')
                }
              >
                <Link
                  href={item.href}
                  className="group flex min-w-0 flex-1 items-center gap-3.5 hover:no-underline"
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${visual.chipClass}`}
                    aria-hidden="true"
                  >
                    <Icon size={18} strokeWidth={2.1} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                      <span
                        className={
                          'line-clamp-2 text-sm leading-snug transition-colors group-hover:text-[#08752a] ' +
                          (isUnread
                            ? 'font-semibold text-[#101719]'
                            : 'font-medium text-[#2c3b47]')
                        }
                      >
                        {item.title}
                      </span>
                      {isUnread && (
                        <span
                          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#118c27]"
                          aria-label="Belum dibaca"
                        />
                      )}
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#546777]">
                      <span className="font-medium text-[#3b4d5c]">
                        {visual.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time
                        dateTime={item.createdAt}
                        className="tabular-nums"
                      >
                        {formatWib(item.createdAt)}
                      </time>
                    </div>
                  </div>
                </Link>

                <div className="flex shrink-0 items-center gap-1.5">
                  {isUnread ? (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(item.id)}
                      disabled={isRowBusy || busyAll}
                      title="Tandai sudah dibaca"
                      aria-label={`Tandai "${item.title}" sudah dibaca`}
                      className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-[#c6e4cf] bg-white text-[#08752a] shadow-2xs transition hover:border-[#118c27] hover:bg-[#118c27] hover:text-white hover:no-underline disabled:opacity-50"
                    >
                      <Check size={16} strokeWidth={2.4} aria-hidden="true" />
                    </button>
                  ) : (
                    <Link
                      href={item.href}
                      aria-label={`Buka ${item.title}`}
                      className="grid h-9 w-9 place-items-center rounded-lg text-[#8ea0ae] transition hover:bg-[#eef3f7] hover:text-[#101719] hover:no-underline"
                    >
                      <ChevronRight size={17} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
