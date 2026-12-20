import { requireCompany } from '@/server/auth/route-access';
import { partnerData } from '@/server/services/partners';
import { OperationForm } from '@/features/operations/form';
import { Input } from '@/features/operations/fields';

export default async function Partners({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const { company, growers, officers, parcels, kiosks } =
    await partnerData(companyId);
  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;
  return (
    <>
      <div className="title">
        <h1>Mitra dan penugasan</h1>
      </div>
      <section className="panel">
        <h2>Undang petani atau petugas</h2>
        <OperationForm url={api('invite')} label="Buat tautan undangan">
          <div className="fields">
            <Input name="email" label="Email penerima" type="email" />
            <label>
              Peran
              <select name="role">
                <option value="FARMER">Petani</option>
                <option value="FIELD_OFFICER">Petugas</option>
              </select>
            </label>
          </div>
        </OperationForm>
      </section>
      <section className="panel">
        <h2>Petani dan lahan</h2>
        {!growers.length && (
          <p className="hint">Belum ada petani yang menerima undangan.</p>
        )}
        {growers.map((farmer) => (
          <details key={farmer.id} className="mt-4 border-t pt-3">
            <summary>
              {farmer.name} ·{' '}
              {farmer.status === 'active' ? 'Aktif' : 'Nonaktif'}
            </summary>
            <p className="mt-3">{farmer.address}</p>
            <ul className="mt-3">
              {parcels
                .filter((farm) => farm.farmerId === farmer.id)
                .map((farm) => (
                  <li key={farm.id}>
                    {farm.name} · {farm.area} ha · {farm.address}
                  </li>
                ))}
            </ul>
            {farmer.status === 'active' && (
              <>
                <OperationForm
                  url={api('assign')}
                  fixed={{ farmerId: farmer.id }}
                  label="Simpan penugasan"
                >
                  <label>
                    Petugas utama
                    <select
                      name="officerId"
                      defaultValue={farmer.officerId ?? ''}
                    >
                      <option value="">Belum ditugaskan</option>
                      {officers
                        .filter((officer) => officer.status === 'active')
                        .map((officer) => (
                          <option key={officer.id} value={officer.id}>
                            {officer.name}
                          </option>
                        ))}
                    </select>
                  </label>
                </OperationForm>
                <details className="mt-6">
                  <summary>Tambah lahan</summary>
                  <OperationForm
                    url={api('farm')}
                    fixed={{ farmerId: farmer.id }}
                    label="Simpan lahan"
                  >
                    <div className="fields">
                      <Input name="name" label="Nama lahan" />
                      <Input name="address" label="Alamat" />
                      <Input name="latitude" label="Lintang" />
                      <Input name="longitude" label="Bujur" />
                      <Input name="area" label="Luas (ha)" />
                    </div>
                  </OperationForm>
                </details>
              </>
            )}
            <OperationForm
              url={api('farmer-status')}
              label={
                farmer.status === 'active'
                  ? 'Nonaktifkan kemitraan'
                  : 'Aktifkan kemitraan'
              }
              fixed={{
                farmerId: farmer.id,
                status: farmer.status === 'active' ? 'inactive' : 'active',
              }}
              confirm="Ubah status kemitraan petani?"
            />
          </details>
        ))}
      </section>
      <section className="panel">
        <h2>Petugas lapangan</h2>
        {!officers.length && <p className="hint">Belum ada petugas aktif.</p>}
        {officers.map((officer) => (
          <details key={officer.id} className="mt-4 border-t pt-3">
            <summary>
              {officer.name} ·{' '}
              {
                growers.filter((farmer) => farmer.officerId === officer.id)
                  .length
              }{' '}
              petani
            </summary>
            <p className="mt-3">{officer.email}</p>
            <OperationForm
              url={api('officer')}
              label="Simpan pengaturan petugas"
              fixed={{ memberId: officer.id }}
            >
              <div className="fields">
                <label>
                  Status
                  <select defaultValue={officer.status} name="status">
                    <option value="active">Aktif</option>
                    <option value="inactive">Nonaktif</option>
                  </select>
                </label>
                <Input
                  name="limit"
                  label="Batas persetujuan (Rp)"
                  required={false}
                  value={officer.approvalLimit?.toString() ?? ''}
                />
              </div>
            </OperationForm>
          </details>
        ))}
      </section>
      <section className="panel">
        <h2>Kios mitra</h2>
        <OperationForm
          url={api('supplier-add')}
          label="Tambahkan kios terdaftar"
        >
          <Input name="email" label="Email akun kios" type="email" />
        </OperationForm>
        {kiosks.map((kiosk) => (
          <details key={kiosk.id} className="mt-4 border-t pt-3">
            <summary>
              {kiosk.name} ·{' '}
              {kiosk.status === 'active'
                ? 'Aktif'
                : kiosk.status === 'pending'
                  ? 'Menunggu persetujuan'
                  : 'Nonaktif'}
            </summary>
            <p>{kiosk.address}</p>
            <OperationForm
              url={api('supplier-status')}
              label={
                kiosk.status === 'active'
                  ? 'Nonaktifkan kios'
                  : 'Setujui kemitraan'
              }
              fixed={{
                id: kiosk.id,
                status: kiosk.status === 'active' ? 'inactive' : 'active',
              }}
            />
          </details>
        ))}
      </section>
      <section className="panel">
        <h2>Profil perusahaan</h2>
        <OperationForm url={api('profile')} label="Simpan profil">
          <div className="fields">
            <Input name="name" label="Nama perusahaan" value={company.name} />
            <Input name="industry" label="Industri" value={company.industry} />
            <Input name="address" label="Alamat" value={company.address} />
            <Input
              name="phone"
              label="Telepon"
              type="tel"
              required={false}
              value={company.phone ?? ''}
            />
          </div>
        </OperationForm>
      </section>
    </>
  );
}
