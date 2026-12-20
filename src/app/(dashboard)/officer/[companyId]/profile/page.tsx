import { dateLabel, money } from '@/features/contracts/model';
import {
  officerContext,
  officerMemberDetails,
} from '@/features/officer/data';

export default async function OfficerProfilePage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { membership, scope } = await officerContext(companyId);
  const details = await officerMemberDetails(companyId, scope.userId);

  return (
    <>
      <div className="title">
        <div>
          <h1>Profil akun</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Informasi akun petugas lapangan yang dikelola oleh{' '}
            {membership.companyName}.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)] lg:items-start">
        <section className="panel">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#dfe7e1] pb-4">
            <div>
              <h2>{details?.fullName ?? 'Petugas lapangan'}</h2>
              <small>Petugas lapangan · {membership.companyName}</small>
            </div>
            <span className="tag ACTIVE ml-auto">
              {details?.status === 'active' ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>

          <dl className="fields">
            <div>
              <dt>Email terdaftar</dt>
              <dd>{details?.email ?? 'Belum tercatat'}</dd>
            </div>
            <div>
              <dt>Nomor telepon</dt>
              <dd>{details?.phone ?? 'Belum dicatat'}</dd>
            </div>
            <div>
              <dt>Batas kewenangan persetujuan</dt>
              <dd className="tabular-nums">
                {details?.approvalLimit != null
                  ? money(details.approvalLimit)
                  : 'Belum ditetapkan perusahaan'}
              </dd>
            </div>
            <div>
              <dt>Bergabung sejak</dt>
              <dd>{details ? dateLabel(details.joinedAt) : 'Belum tercatat'}</dd>
            </div>
          </dl>
        </section>

        <section className="panel">
          <h2>Pengaturan profil</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#52685e]">
            Perubahan data profil, foto, dan preferensi notifikasi menunggu
            endpoint backend <code>PATCH /api/v1/profile</code>. Untuk
            mengganti kata sandi, gunakan halaman Lupa kata sandi dari menu
            masuk.
          </p>
        </section>
      </div>
    </>
  );
}
