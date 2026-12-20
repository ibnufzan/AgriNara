import { farmerContext } from '@/features/farmer/data';
import { records } from '@/server/repositories/contracts';

export default async function FarmerProfilePage() {
  const { account, scope } = await farmerContext();
  const contractList = await records(scope);

  const farms = Array.from(
    new Map(
      contractList.map((row) => [
        row.farmId,
        {
          id: row.farmId,
          name: row.farm,
          area: row.area,
          address: row.address,
          company: row.company,
          officer: row.officer,
        },
      ]),
    ).values(),
  );

  return (
    <>
      <div className="title">
        <div>
          <h1>Profil petani</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Identitas akun dan daftar lahan kemitraan Anda.
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,1fr)] lg:items-start">
        <section className="panel">
          <div className="flex flex-wrap items-center gap-3 border-b border-[#dfe7e1] pb-4">
            <div>
              <h2>{account.fullName}</h2>
              <small>Petani mitra</small>
            </div>
            <span className="tag ACTIVE ml-auto">Aktif</span>
          </div>

          <dl className="fields">
            <div>
              <dt>Email terdaftar</dt>
              <dd>{account.email}</dd>
            </div>
            <div>
              <dt>Nomor telepon</dt>
              <dd>{account.phone ?? 'Belum dicatat'}</dd>
            </div>
          </dl>

          {farms.length > 0 && (
            <div className="border-t border-[#dfe7e1] pt-4">
              <h2 className="mb-2 text-base">Lahan terdaftar</h2>
              <ul className="divide-y divide-[#dfe7e1]">
                {farms.map((farm) => (
                  <li key={farm.id} className="py-3 text-xs">
                    <strong className="text-sm text-[#113e30]">
                      {farm.name} ({farm.area} ha)
                    </strong>
                    <div className="mt-1 text-[#52685e]">{farm.address}</div>
                    <div className="mt-1 text-[#52685e]">
                      Mitra: {farm.company} · Petugas:{' '}
                      {farm.officer ?? 'Belum ditugaskan'}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="panel">
          <h2>Pengaturan akun</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#52685e]">
            Akun petani dibuat dan diundang oleh perusahaan mitra. Perubahan
            data profil menunggu endpoint backend{' '}
            <code>PATCH /api/v1/profile</code>. Untuk mengganti kata sandi,
            gunakan halaman Lupa kata sandi dari menu masuk.
          </p>
        </section>
      </div>
    </>
  );
}
