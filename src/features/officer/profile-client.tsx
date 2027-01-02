'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bell, ShieldCheck, UserRound } from 'lucide-react';
import { AvatarUploader } from '@/features/operations/avatar-uploader';
import { ProfileEditForm } from '@/features/operations/profile-form';

export type OfficerSettingsSection = 'profile' | 'security' | 'notifications';

export function OfficerProfileClient({
  companyId,
  companyName,
  initialSection,
  fullName,
  initials,
  avatarUrl,
  email,
  phone,
  approvalLimitLabel,
  unreadCount,
}: {
  companyId: string;
  companyName: string;
  initialSection: OfficerSettingsSection;
  fullName: string;
  initials: string;
  avatarUrl: string | null;
  email: string;
  phone: string | null;
  approvalLimitLabel: string;
  unreadCount: number;
}) {
  const [activeSection, setActiveSection] =
    useState<OfficerSettingsSection>(initialSection);

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
      <nav
        aria-label="Menu pengaturan petugas"
        className="panel mb-0! flex gap-1.5 overflow-x-auto p-2! lg:flex-col lg:gap-1.5 lg:p-3!"
      >
        {(
          [
            ['profile', 'Profil Saya', UserRound],
            ['security', 'Keamanan Akun', ShieldCheck],
            ['notifications', 'Notifikasi', Bell],
          ] as const
        ).map(([sectionKey, label, NavIcon]) => {
          const isCurrent = activeSection === sectionKey;
          return (
            <button
              key={sectionKey}
              type="button"
              onClick={() => setActiveSection(sectionKey)}
              aria-current={isCurrent ? 'page' : undefined}
              className={
                'officer-item-link flex min-h-[40px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] border-0 px-3 py-2 text-left text-sm transition lg:min-h-[44px] lg:w-full lg:gap-2.5 lg:px-3.5 lg:py-2.5 ' +
                (isCurrent
                  ? 'bg-gradient-to-r from-[#28a141] to-[#118c27] font-semibold text-white shadow-xs'
                  : 'bg-transparent font-medium text-[#3b4a58] hover:bg-[#edf9f0] hover:text-[#101719]')
              }
            >
              <NavIcon size={18} aria-hidden="true" />
              <span>{label}</span>
            </button>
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

            <div className="grid gap-6 md:grid-cols-[152px_minmax(0,1fr)] md:items-start">
              <AvatarUploader
                initialAvatarUrl={avatarUrl}
                initials={initials}
                name={fullName}
                subtitle="Petugas Lapangan"
              />

              <dl className="space-y-3">
                <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                  <dt className="mb-0! text-xs font-semibold text-[#3b4a58]">
                    Nama Lengkap
                  </dt>
                  <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                    {fullName}
                  </dd>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                  <dt className="mb-0! text-xs font-semibold text-[#3b4a58]">
                    Email
                  </dt>
                  <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                    {email}
                  </dd>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                  <dt className="mb-0! text-xs font-semibold text-[#3b4a58]">
                    No. Telepon
                  </dt>
                  <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719] tabular-nums">
                    {phone ?? 'Belum dicatat'}
                  </dd>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                  <dt className="mb-0! text-xs font-semibold text-[#3b4a58]">
                    Jabatan &amp; Mitra
                  </dt>
                  <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-medium text-[#101719]">
                    Petugas Lapangan · {companyName}
                  </dd>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-[148px_minmax(0,1fr)] sm:items-center">
                  <dt className="mb-0! text-xs font-semibold text-[#3b4a58]">
                    Batas Persetujuan
                  </dt>
                  <dd className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] px-3.5 py-2.5 text-sm font-semibold text-[#08752a] tabular-nums">
                    {approvalLimitLabel}
                  </dd>
                </div>
              </dl>
            </div>

            <ProfileEditForm initialFullName={fullName} initialPhone={phone} />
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
              <strong className="text-[#101719]">{email}</strong> melalui
              autentikasi Supabase.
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
                {unreadCount}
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
  );
}
