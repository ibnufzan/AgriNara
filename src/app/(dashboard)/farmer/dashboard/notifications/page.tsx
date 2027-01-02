import { NotificationsInbox } from '@/components/notifications-inbox';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import { farmerContext, farmerNotificationsList } from '@/features/farmer/data';

export default async function FarmerNotificationsPage() {
  const { scope } = await farmerContext();
  const items = await farmerNotificationsList(scope);

  return (
    <>
      <PushNotificationCard testHref="/farmer/dashboard/notifications" />
      <NotificationsInbox
        ariaLabel="Riwayat notifikasi petani"
        emptyHint="Notifikasi akan muncul otomatis saat kontrak dikirim, laporan diverifikasi, atau voucher diterbitkan."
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
