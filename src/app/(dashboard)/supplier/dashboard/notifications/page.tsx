import { NotificationsInbox } from '@/components/notifications-inbox';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import { supplierContext } from '@/features/supplier/data';
import { listNotifications } from '@/server/services/notifications';

export default async function SupplierNotificationsPage() {
  const { scope } = await supplierContext();
  const items = await listNotifications(scope.userId);

  return (
    <>
      <PushNotificationCard testHref="/supplier/dashboard/notifications" />
      <NotificationsInbox
        ariaLabel="Riwayat notifikasi kios"
        emptyHint="Notifikasi akan muncul otomatis saat pesanan masuk atau settlement selesai."
        initialItems={items.map((item) => ({
          id: item.id,
          kind: item.kind,
          title: item.title,
          href: item.href,
          readAt: item.readAt ? item.readAt.toISOString() : null,
          createdAt: item.createdAt.toISOString(),
        }))}
      />
    </>
  );
}
