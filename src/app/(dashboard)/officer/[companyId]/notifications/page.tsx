import { NotificationsInbox } from '@/components/notifications-inbox';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import {
  officerContext,
  officerNotificationsList,
} from '@/features/officer/data';

export default async function OfficerNotificationsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { scope } = await officerContext(companyId);
  const items = await officerNotificationsList(scope);

  return (
    <>
      <PushNotificationCard testHref={`/officer/${companyId}/notifications`} />
      <NotificationsInbox
        companyId={companyId}
        ariaLabel="Riwayat notifikasi petugas"
        emptyHint="Notifikasi akan muncul otomatis saat petani mengirim laporan atau draf pengadaan memerlukan persetujuan Anda."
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
