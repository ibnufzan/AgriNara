import Link from 'next/link';
import { Bell, ShieldCheck, UserRound } from 'lucide-react';
import { money } from '@/features/contracts/model';
import {
  officerContext,
  officerCounts,
  officerMemberDetails,
} from '@/features/officer/data';
import { ProfileEditForm } from '@/features/operations/profile-form';

type SettingsSection = 'profile' | 'security' | 'notifications';

export default async function OfficerProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { companyId } = await params;
  const { membership, scope } = await officerContext(companyId);
  const [member, counts] = await Promise.all([
    officerMemberDetails(companyId, membership.userId),
    officerCounts(scope),
  ]);

  const rawSection = (await searchParams).section;
  const activeSection: SettingsSection =
    rawSection === 'security' || rawSection === 'notifications'
      ? rawSection
      : 'profile';

  const fullName = member?.fullName ?? 'Petugas Lapangan';
  const initials =
    fullName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'PL';

  const root = `/officer/${companyId}/profile`;

  return (
    <>
      <div className="title">
        <div>
          <h1>Pengaturan</h1>
          <p className="mt-1 text-sm text-[#3b4a58]">
            Kelola informasi akun dan preferensi sistem Anda.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Menu pengaturan petugas"
          className="panel flex flex-col gap-1 !p-3 max-[760px]:!flex max-[760px]:!flex-col"
        >
          {[
            ['profile', 'Profil Saya', UserRound],
            ['security', 'Keamanan Akun', ShieldCheck],
            ['notifications', 'Notifikasi', Bell],
          ].map(([key, label, Icon]) => {
            const sectionKey = key as SettingsSection;
            const isCurrent = activeSection === sectionKey;
            const NavIcon = Icon as typeof UserRound;
            return (
              <Link
                key={sectionKey}
                href={
                  sectionKey === 'profile'
                    ? root
                    : `${root}?section=${sectionKey}`
                }
                aria-current={isCurrent ? 'page' : undefined}
                className={
                  'flex min-h-[44px] items-center gap-2.5 rounded-[10px] px-3 py-2.5 text-sm hover:no-underline ' +
                  (isCurrent
                    ? 'bg-[#def8e2] font-semibold text-[#08752a]'
                    : 'font-medium text-[#3b4a58] hover:bg-[#edf9f0] hover:text-[#101719]')
                }
              >
                <NavIcon size={18} aria-hidden="true" />
                <span>{label as string}</span>
              </Link>
            );
          })}
        </nav>

        <section className="panel space-y-5">
          {activeSection === 'profile' && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dce5f0] pb-4">
                <div>
                  <h2>Profil Saya</h2>
                  <small className="mt-0.5 block text-[#3b4a58]">
                    Identitas petugas lapangan dan batas persetujuan pengadaan.
                  </small>
                </div>
                <span className="inline-flex rounded-full bg-[#def8e2] px-3 py-1 text-xs font-semibold text-[#08752a]">
                  Aktif
                </span>
              </div>

              <div className="grid gap-6 md:grid-cols-[120px_minmax(0,1fr)] md:items-start">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div
                    aria-hidden="true"
                    className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#bfe8c7] bg-[#def8e2] text-2xl font-bold text-[#08752a]"
                  >
                    {initials}
                  </div>
                  <small className="text-xs text-[#3b4a58]">
                    Petugas Lapangan
                  </small>
                </div>

                <dl className="space-y-3">
                  <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Nama Lengkap
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {fullName}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Email
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      {member?.email ?? '-'}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      No. Telepon
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719] tabular-nums">
                      {member?.phone ?? 'Belum dicatat'}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Jabatan &amp; Mitra
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                      Petugas Lapangan · {membership.companyName}
                    </dd>
                  </div>
                  <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                    <dt className="text-xs font-semibold text-[#3b4a58] !mb-0">
                      Batas Persetujuan
                    </dt>
                    <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-semibold text-[#08752a] tabular-nums">
                      {member?.approvalLimit
                        ? money(member.approvalLimit)
                        : 'Mengikuti ketentuan perusahaan'}
                    </dd>
                  </div>
                </dl>
              </div>

              <ProfileEditForm
                initialFullName={fullName}
                initialPhone={member?.phone ?? null}
              />
            </>
          )}

          {activeSection === 'security' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Keamanan Akun</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Kelola akses masuk dan pemulihan kata sandi akun petugas Anda.
                </small>
              </div>
              <p className="text-sm leading-relaxed text-[#3b4a58]">
                Akun Anda masuk menggunakan email{' '}
                <strong className="text-[#101719]">
                  {member?.email ?? '-'}
                </strong>{' '}
                melalui autentikasi Supabase.
              </p>
              <Link
                href="/forgot-password"
                className="secondary min-h-[44px] hover:no-underline"
              >
                Atur ulang kata sandi
              </Link>
            </>
          )}

          {activeSection === 'notifications' && (
            <>
              <div className="border-b border-[#dce5f0] pb-4">
                <h2>Preferensi Notifikasi</h2>
                <small className="mt-0.5 block text-[#3b4a58]">
                  Notifikasi laporan masuk, draf pengadaan AI, dan peringatan
                  lapangan dikirim otomatis ke kotak masuk Anda.
                </small>
              </div>
              <p className="text-sm text-[#3b4a58]">
                Saat ini terdapat{' '}
                <strong className="text-[#101719] tabular-nums">
                  {counts.unreadNotifications}
                </strong>{' '}
                notifikasi belum dibaca.
              </p>
              <Link
                href={`/officer/${companyId}/notifications`}
                className="primary min-h-[44px] hover:no-underline"
              >
                Buka kotak masuk notifikasi
              </Link>
            </>
          )}
        </section>
      </div>
    </>
  );
}
