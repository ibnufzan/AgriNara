import Link from 'next/link';
import { officerContext } from '@/features/officer/data';
import { NotificationReadButton } from '@/features/officer/decision-forms';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';

const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

export default async function OfficerNotificationsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const [items, unread] = await Promise.all([
    listNotifications(scope.userId, companyId),
    unreadNotifications(scope.userId, companyId),
  ]);

  return (
    <>
      <div className="title">
        <div>
          <h1>Notifikasi</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Pemberitahuan laporan kebun, risiko tinggi, pengadaan, dan status
            pesanan petani binaan Anda.
          </p>
        </div>
        {unread > 0 && (
          <NotificationReadButton companyId={companyId} mode="all" />
        )}
      </div>

      <section className="panel" aria-label="Riwayat notifikasi petugas">
        {!items.length ? (
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada notifikasi.
            </p>
            <p className="text-xs text-[#52685e]">
              Notifikasi otomatis muncul saat petani mengirim laporan baru,
              kontrak diaktifkan, atau pengadaan menunggu persetujuan.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#dfe7e1]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      className="font-semibold text-[#167549] hover:underline"
                      href={item.href}
                    >
                      {item.title}
                    </Link>
                    {!item.readAt && (
                      <span className="inline-flex items-center rounded-full bg-[#fff1ca] px-2.5 py-0.5 text-xs font-medium text-[#815007]">
                        Belum dibaca
                      </span>
                    )}
                  </div>
                  <small className="mt-1">
                    <time dateTime={item.createdAt.toISOString()}>
                      {timestamp.format(item.createdAt)} WIB
                    </time>
                  </small>
                </div>
                {!item.readAt && (
                  <NotificationReadButton
                    companyId={companyId}
                    notificationId={item.id}
                    mode="single"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
