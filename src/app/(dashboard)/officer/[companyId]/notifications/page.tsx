import Link from 'next/link';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import {
  officerContext,
  officerNotificationsList,
  officerUnreadCount,
} from '@/features/officer/data';
import { NotificationReadButton } from '@/features/officer/decision-forms';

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
    officerNotificationsList(scope),
    officerUnreadCount(scope),
  ]);

  return (
    <>
      <div className="title">
        <div>
          <h1>Notifikasi</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pemberitahuan laporan masuk, draf pengadaan AI, dan peringatan
            lapangan.
          </p>
        </div>
        {unread > 0 && (
          <NotificationReadButton companyId={companyId} mode="all" />
        )}
      </div>

      <PushNotificationCard testHref={`/officer/${companyId}/notifications`} />

      <section className="panel" aria-label="Riwayat notifikasi petugas">
        {!items.length ? (
          <div className="empty">
            <p className="font-medium text-[#101719]">Belum ada notifikasi.</p>
            <small className="text-[#3b4a58]">
              Notifikasi akan muncul otomatis saat petani mengirim laporan atau
              draf pengadaan memerlukan persetujuan Anda.
            </small>
          </div>
        ) : (
          <ul className="divide-y divide-[#dce5f0]">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-1 last:pb-1"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      className="font-semibold text-[#08752a] hover:underline"
                      href={item.href}
                    >
                      {item.title}
                    </Link>
                    {!item.readAt && (
                      <span className="inline-flex items-center rounded-full bg-[#fff1d4] px-2.5 py-0.5 text-xs font-semibold text-[#8a5300]">
                        Belum dibaca
                      </span>
                    )}
                  </div>
                  <small className="mt-1 block text-[#3b4a58]">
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
