import Link from 'next/link';
import { Bell } from 'lucide-react';
import {
  SupplierMarkAllReadButton,
  SupplierNotificationReadButton,
} from '@/features/supplier/actions';
import { dateTimeLabel } from '@/features/supplier/badges';
import {
  supplierContext,
  supplierDashboardData,
} from '@/features/supplier/data';

export default async function SupplierNotificationsPage() {
  const { scope } = await supplierContext();
  const { notifications, unreadCount } = await supplierDashboardData(scope);

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Operasional kios</p>
          <h1>Notifikasi</h1>
        </div>
        <SupplierMarkAllReadButton unreadCount={unreadCount} />
      </div>

      <section className="panel">
        {!notifications.length ? (
          <div className="empty">
            <Bell size={28} aria-hidden="true" />
            <p className="font-medium text-[#113e30]">
              Belum ada notifikasi masuk
            </p>
            <small>
              Pemberitahuan pesanan baru, voucher siap pakai, dan settlement
              virtual akan muncul di sini.
            </small>
          </div>
        ) : (
          <ul className="divide-y divide-[#dfe7e1]">
            {notifications.map((note) => {
              const unread = !note.readAt;
              return (
                <li
                  key={note.id}
                  className={
                    'flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between ' +
                    (unread ? 'border-l-[3px] border-[#15583c] pl-3' : 'pl-3.5')
                  }
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={note.href}
                        className={
                          unread
                            ? 'text-sm font-semibold text-[#167549] hover:underline'
                            : 'text-sm font-medium text-[#52685e] hover:underline'
                        }
                      >
                        {note.title}
                      </Link>
                      <span
                        className={
                          unread
                            ? 'inline-flex rounded-full bg-[#fff1ca] px-2 py-0.5 text-xs font-medium text-[#815007]'
                            : 'inline-flex rounded-full bg-[#eef1f3] px-2 py-0.5 text-xs font-medium text-[#52685e]'
                        }
                      >
                        {unread ? 'Belum dibaca' : 'Sudah dibaca'}
                      </span>
                    </div>
                    <small className="text-xs">
                      <time dateTime={note.createdAt.toISOString()}>
                        {dateTimeLabel(note.createdAt)}
                      </time>
                    </small>
                  </div>
                  {unread && (
                    <div className="shrink-0">
                      <SupplierNotificationReadButton
                        notificationId={note.id}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
