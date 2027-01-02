'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCheck,
  CheckCircle2,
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
  detail: string;
  actionLabel: string;
};

const KIND_VISUALS: Record<string, KindVisual> = {
  'contract.sent': {
    icon: FileText,
    category: 'Kontrak Kemitraan',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
    detail:
      'Perusahaan mengirimkan draf kontrak kemitraan baru. Tinjau rincian komoditas, anggaran, dan jadwal tanam sebelum menyetujui.',
    actionLabel: 'Tinjau kontrak',
  },
  'contract.accepted': {
    icon: FileText,
    category: 'Kontrak Kemitraan',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Petani telah menyetujui ketentuan kontrak kemitraan. Anda dapat mengaktifkan kontrak dan menyiapkan alokasi modal budidaya.',
    actionLabel: 'Buka kontrak',
  },
  'contract.active': {
    icon: FileText,
    category: 'Kontrak Kemitraan',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Kontrak kemitraan kini berstatus aktif dan siap dijalankan sesuai rencana budidaya.',
    actionLabel: 'Lihat detail kontrak',
  },
  'report.submitted': {
    icon: ClipboardList,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
    detail:
      'Petani mengirimkan pembaruan perkembangan kebun. Periksa catatan dan lampiran foto untuk verifikasi lapangan.',
    actionLabel: 'Verifikasi laporan',
  },
  'report.high_risk': {
    icon: AlertTriangle,
    category: 'Peringatan Risiko',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
    detail:
      'Laporan budidaya mencatat potensi risiko tinggi di kebun. Segera tinjau kondisi tanaman untuk menentukan tindakan pengadaan.',
    actionLabel: 'Tinjau laporan risiko',
  },
  'report.verified': {
    icon: ClipboardCheck,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Laporan budidaya Anda telah diverifikasi oleh petugas lapangan dan tercatat pada progres kebun.',
    actionLabel: 'Lihat laporan',
  },
  'report.revised': {
    icon: RotateCcw,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
    detail:
      'Petugas lapangan meminta perbaikan pada laporan budidaya Anda. Periksa catatan petugas lalu kirim ulang.',
    actionLabel: 'Perbaiki laporan',
  },
  'report.rejected': {
    icon: XCircle,
    category: 'Laporan Kebun',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
    detail:
      'Laporan budidaya tidak dapat disetujui oleh petugas. Lihat catatan alasan penolakan pada halaman laporan.',
    actionLabel: 'Lihat catatan petugas',
  },
  'procurement.pending': {
    icon: ShoppingCart,
    category: 'Pengadaan',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
    detail:
      'Draf rencana pengadaan sarana produksi memerlukan persetujuan Anda sebelum diteruskan ke kios mitra.',
    actionLabel: 'Tinjau persetujuan',
  },
  'procurement.approved': {
    icon: CheckCircle2,
    category: 'Pengadaan',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Rencana pengadaan telah disetujui dan saldo modal kontrak telah dicadangkan untuk pesanan terkait.',
    actionLabel: 'Lihat pengadaan',
  },
  'procurement.rejected': {
    icon: XCircle,
    category: 'Pengadaan',
    chipClass: 'bg-[#feeceb] text-[#b42318]',
    detail:
      'Pengajuan pengadaan ditolak. Saldo yang dicadangkan tetap aman di kontrak terkait.',
    actionLabel: 'Lihat detail pengadaan',
  },
  'procurement.revision': {
    icon: RotateCcw,
    category: 'Pengadaan',
    chipClass: 'bg-[#fef4dc] text-[#9a5b13]',
    detail:
      'Draf pengadaan dikembalikan untuk penyesuaian ulang sebelum diajukan kembali.',
    actionLabel: 'Buka pengadaan',
  },
  'order.created': {
    icon: Package,
    category: 'Pesanan Kios',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
    detail:
      'Pesanan sarana produksi baru masuk dari kemitraan AgriNara. Segera periksa stok dan konfirmasi kesiapan barang.',
    actionLabel: 'Proses pesanan',
  },
  'order.confirmed': {
    icon: Package,
    category: 'Pesanan Kios',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
    detail:
      'Kios mitra telah mengonfirmasi pesanan sarana produksi dan sedang menyiapkan barang.',
    actionLabel: 'Pantau pesanan',
  },
  'voucher.ready': {
    icon: Ticket,
    category: 'Voucher Kios',
    chipClass: 'bg-[#f1ecfe] text-[#5935d6]',
    detail:
      'Voucher digital sudah siap digunakan. Tunjukkan kode voucher ini di kios mitra untuk mengambil barang.',
    actionLabel: 'Buka voucher',
  },
  'order.handover': {
    icon: PackageCheck,
    category: 'Serah Terima',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Kios mitra mencatat barang telah diserahkan. Konfirmasi penerimaan barang agar transaksi terselesaikan.',
    actionLabel: 'Konfirmasi penerimaan',
  },
  'order.settled': {
    icon: Wallet,
    category: 'Transaksi Virtual',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
    detail:
      'Penerimaan barang telah dikonfirmasi petani dan transaksi ledger simulasi berhasil diselesaikan.',
    actionLabel: 'Lihat transaksi',
  },
  'supplier.invited': {
    icon: Store,
    category: 'Kemitraan Kios',
    chipClass: 'bg-[#e7f3fe] text-[#0b61a4]',
    detail:
      'Perusahaan pangan mengundang kios Anda bergabung dalam jaringan kemitraan AgriNara.',
    actionLabel: 'Lihat kemitraan',
  },
  'supplier.approved': {
    icon: Store,
    category: 'Kemitraan Kios',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Status kemitraan kios Anda telah disetujui dan aktif menerima pesanan pengadaan.',
    actionLabel: 'Buka dasbor kios',
  },
  'activation.accepted': {
    icon: UserCheck,
    category: 'Akun Mitra',
    chipClass: 'bg-[#e7f7ec] text-[#08752a]',
    detail:
      'Mitra baru telah menyelesaikan aktivasi akun dan kini dapat mengakses ruang kerja AgriNara.',
    actionLabel: 'Lihat daftar mitra',
  },
};

const DEFAULT_VISUAL: KindVisual = {
  icon: Bell,
  category: 'AgriNara',
  chipClass: 'bg-[#eaf7ee] text-[#08752a]',
  detail: 'Pemberitahuan aktivitas terbaru pada ruang kerja Anda.',
  actionLabel: 'Buka halaman terkait',
};

const dayKeyFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const timeOnlyFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
});

const shortDateFmt = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: 'numeric',
  month: 'short',
});

const fullTimestampFmt = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
});

function splitTitle(rawTitle: string) {
  const sepIndex = rawTitle.indexOf(' — ');
  if (sepIndex === -1) {
    return { headline: rawTitle, summary: '' };
  }
  return {
    headline: rawTitle.slice(0, sepIndex).trim(),
    summary: rawTitle.slice(sepIndex + 3).trim(),
  };
}

function formatWib(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${fullTimestampFmt.format(date).replace('.', ':')} WIB`;
}

function compactTime(iso: string, todayKey: string, yesterdayKey: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const key = dayKeyFmt.format(date);
  if (key === todayKey) return timeOnlyFmt.format(date).replace('.', ':');
  if (key === yesterdayKey) return 'Kemarin';
  return shortDateFmt.format(date);
}

function dateBucket(iso: string, todayKey: string, yesterdayKey: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Sebelumnya';
  const key = dayKeyFmt.format(date);
  if (key === todayKey) return 'Hari ini';
  if (key === yesterdayKey) return 'Kemarin';
  return 'Sebelumnya';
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
  const [selectedId, setSelectedId] = useState<string | null>(null);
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

  const { todayKey, yesterdayKey } = useMemo(() => {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86_400_000);
    return {
      todayKey: dayKeyFmt.format(now),
      yesterdayKey: dayKeyFmt.format(yesterday),
    };
  }, []);

  const grouped = useMemo(() => {
    const buckets: Array<{
      label: 'Hari ini' | 'Kemarin' | 'Sebelumnya';
      entries: NotificationItem[];
    }> = [
      { label: 'Hari ini', entries: [] },
      { label: 'Kemarin', entries: [] },
      { label: 'Sebelumnya', entries: [] },
    ];
    for (const item of visibleItems) {
      const label = dateBucket(item.createdAt, todayKey, yesterdayKey);
      const target = buckets.find((bucket) => bucket.label === label);
      if (target) target.entries.push(item);
    }
    return buckets.filter((bucket) => bucket.entries.length > 0);
  }, [visibleItems, todayKey, yesterdayKey]);

  async function markOneRead(item: NotificationItem) {
    if (item.readAt) return;
    setErrorText(null);
    const nowIso = new Date().toISOString();
    setItems((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, readAt: nowIso } : row,
      ),
    );
    try {
      const res = await fetch(
        `/api/v1/notifications/${item.id}/read${query}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
          keepalive: true,
        },
      );
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          body?.error?.message ?? 'Gagal menandai notifikasi sudah dibaca.',
        );
      }
      router.refresh();
    } catch (error) {
      setItems((prev) =>
        prev.map((row) =>
          row.id === item.id ? { ...row, readAt: null } : row,
        ),
      );
      setErrorText(
        error instanceof Error
          ? error.message
          : 'Gagal menandai notifikasi sudah dibaca.',
      );
    }
  }

  async function handleMarkAllRead() {
    if (busyAll || unreadCount === 0) return;
    setErrorText(null);
    setBusyAll(true);
    const nowIso = new Date().toISOString();
    const previous = items;
    setItems((prev) =>
      prev.map((item) => (item.readAt ? item : { ...item, readAt: nowIso })),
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

  function handleSelect(item: NotificationItem) {
    setSelectedId((prev) => (prev === item.id ? null : item.id));
    if (!item.readAt) {
      void markOneRead(item);
    }
  }

  return (
    <section className="panel notif-inbox" aria-label={ariaLabel}>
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

        <div className="flex flex-wrap items-center gap-3">
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={busyAll}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#cde6d4] bg-[#f3fbf5] px-3 py-1.5 text-xs font-semibold text-[#08752a] transition hover:bg-[#e5f6ea] disabled:opacity-60"
            >
              <CheckCheck size={15} aria-hidden="true" />
              <span>{busyAll ? 'Menyimpan...' : 'Tandai semua dibaca'}</span>
            </button>
          ) : (
            <span className="text-xs text-[#546777]">
              Klik pesan untuk membaca detail.
            </span>
          )}
        </div>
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
        <div>
          {grouped.map((group) => (
            <div key={group.label}>
              <div className="border-y border-[#e6eef3] bg-[#f7faf8] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#546777] first:border-t-0 sm:px-5">
                {group.label}
              </div>
              <ul className="divide-y divide-[#edf2f6]">
                {group.entries.map((item) => {
                  const visual = KIND_VISUALS[item.kind] ?? DEFAULT_VISUAL;
                  const Icon = visual.icon;
                  const isUnread = !item.readAt;
                  const isOpen = selectedId === item.id;
                  const { headline, summary } = splitTitle(item.title);

                  return (
                    <li
                      key={item.id}
                      className={
                        'transition-colors ' +
                        (isOpen
                          ? 'bg-[#f4fbf6]'
                          : isUnread
                            ? 'bg-[#f6fcf8] hover:bg-[#eef9f1]'
                            : 'bg-white hover:bg-[#f9fbfc]')
                      }
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => handleSelect(item)}
                        className="flex min-h-[70px] w-full cursor-pointer items-start gap-3.5 px-4 py-3.5 text-left sm:px-5"
                      >
                        <span
                          className={`mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-full ${visual.chipClass}`}
                          aria-hidden="true"
                        >
                          <Icon size={20} strokeWidth={1.9} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span
                              className={
                                'truncate text-sm ' +
                                (isUnread
                                  ? 'font-bold text-[#101719]'
                                  : 'font-semibold text-[#2c3b47]')
                              }
                            >
                              {visual.category}
                            </span>
                            <time
                              dateTime={item.createdAt}
                              className={
                                'shrink-0 text-xs tabular-nums ' +
                                (isUnread
                                  ? 'font-semibold text-[#08752a]'
                                  : 'text-[#64748b]')
                              }
                            >
                              {compactTime(
                                item.createdAt,
                                todayKey,
                                yesterdayKey,
                              )}
                            </time>
                          </span>

                          <span className="mt-0.5 flex items-center justify-between gap-3">
                            <span
                              className={
                                'line-clamp-1 text-[13px] ' +
                                (isUnread
                                  ? 'font-medium text-[#1e2e27]'
                                  : 'text-[#546777]')
                              }
                            >
                              {headline}
                              {summary && (
                                <span className="font-normal text-[#546777]">
                                  {' · '}
                                  {summary}
                                </span>
                              )}
                            </span>
                            <span className="flex shrink-0 items-center">
                              {isUnread ? (
                                <span
                                  className="h-2.5 w-2.5 rounded-full bg-[#118c27]"
                                  aria-label="Belum dibaca"
                                />
                              ) : (
                                <CheckCheck
                                  size={15}
                                  className="text-[#118c27]"
                                  aria-label="Sudah dibaca"
                                />
                              )}
                            </span>
                          </span>
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-[#dcece0] bg-white/85 px-4 py-3.5 pl-[74px] sm:px-5 sm:pl-[78px]">
                          <p className="text-sm font-semibold text-[#101719]">
                            {headline}
                          </p>
                          {summary && (
                            <p className="mt-1.5 rounded-lg border border-[#e2ece5] bg-[#f6fbf7] px-3 py-2 text-xs font-medium leading-relaxed text-[#143123]">
                              {summary}
                            </p>
                          )}
                          <p className="mt-1.5 text-xs leading-relaxed text-[#3b4a58]">
                            {visual.detail}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-[11px] tabular-nums text-[#64748b]">
                              {formatWib(item.createdAt)}
                            </span>
                            <Link
                              href={item.href}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#08752a] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#065f22] hover:no-underline"
                            >
                              <span>{visual.actionLabel}</span>
                              <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
