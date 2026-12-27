import Link from 'next/link';
import { PushNotificationCard } from '@/components/pwa/push-notification-card';
import {
  companyNotificationsList,
  companyUnreadCount,
} from '@/features/company/data';
import { requireCompany } from '@/server/auth/route-access';
import { OperationForm } from '@/features/operations/form';

const timestamp = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Jakarta',
});

export default async function Page({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const [items, unread] = await Promise.all([
    companyNotificationsList(companyId, userId),
    companyUnreadCount(companyId, userId),
  ]);
  const query = '?companyId=' + companyId;

  return (
    <>
      <div className="title">
        <h1>Notifikasi</h1>
        {unread > 0 && (
          <OperationForm
            url={'/api/v1/notifications/read-all' + query}
            label="Tandai semua sudah dibaca"
          />
        )}
      </div>
      <PushNotificationCard testHref={`/company/${companyId}/notifications`} />
      <section className="panel" aria-label="Riwayat notifikasi">
        {!items.length && <p className="hint">Belum ada notifikasi.</p>}
        <ul>
          {items.map((item) => (
            <li key={item.id} className="pair event">
              <div>
                <Link className="text-link" href={item.href}>
                  {item.title}
                </Link>
                <small>
                  <time dateTime={item.createdAt.toISOString()}>
                    {timestamp.format(item.createdAt)} WIB
                  </time>
                  {!item.readAt && ' · Belum dibaca'}
                </small>
              </div>
              {!item.readAt && (
                <OperationForm
                  url={'/api/v1/notifications/' + item.id + '/read' + query}
                  label="Tandai dibaca"
                />
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
