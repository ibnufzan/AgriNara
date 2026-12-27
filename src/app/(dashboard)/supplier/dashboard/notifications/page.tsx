import Link from 'next/link';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import {
  SupplierMarkAllReadButton,
  SupplierNotificationReadButton,
} from '@/features/supplier/actions';
import { dateTimeLabel } from '@/features/supplier/badges';
import { supplierContext } from '@/features/supplier/data';
import {
  listNotifications,
  unreadNotifications,
} from '@/server/services/notifications';

export default async function SupplierNotificationsPage() {
  const { scope } = await supplierContext();
  const [items, unread] = await Promise.all([
    listNotifications(scope.userId),
    unreadNotifications(scope.userId),
  ]);

  return (
    <>
      <div className="title">
        <div>
          <h1>Notifikasi</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Pemberitahuan pesanan baru, peringatan stok menipis, dan settlement
            selesai.
          </p>
        </div>
        {unread > 0 && <SupplierMarkAllReadButton unreadCount={unread} />}
      </div>

      <PushNotificationCard testHref="/supplier/dashboard/notifications" />

      <section className="panel" aria-label="Riwayat notifikasi kios">
        {!items.length ? (
          <div className="empty">
            <p className="font-medium text-[#101719]">Belum ada notifikasi.</p>
            <small className="text-[#3b4a58]">
              Notifikasi akan muncul otomatis saat pesanan masuk atau settlement
              selesai.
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
                    {dateTimeLabel(item.createdAt)}
                  </small>
                </div>
                {!item.readAt && (
                  <SupplierNotificationReadButton notificationId={item.id} />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
