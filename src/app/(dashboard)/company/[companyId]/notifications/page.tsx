import { NotificationsInbox } from '@/components/notifications-inbox';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import { companyNotificationsList } from '@/features/company/data';
import { requireCompany } from '@/server/auth/route-access';

export default async function Page({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const items = await companyNotificationsList(companyId, userId);

  return (
    <>
      <PushNotificationCard testHref={`/company/${companyId}/notifications`} />
      <NotificationsInbox
        companyId={companyId}
        ariaLabel="Riwayat notifikasi perusahaan"
        emptyHint="Notifikasi akan muncul otomatis saat kontrak disetujui, pengadaan diputuskan, atau transaksi selesai."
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
