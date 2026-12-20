import { requireCompany } from '@/server/auth/route-access';
import { managedInvitations } from '@/server/services/activation';
import { partnerData } from '@/server/services/partners';
import { OperationForm } from '@/features/operations/form';
import { Input } from '@/features/operations/fields';

export default async function Partners({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ view?: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const [{ company, growers, officers, parcels, kiosks }, activation] =
    await Promise.all([partnerData(companyId), managedInvitations(companyId)]);
  const now = new Date();
  const { view } = await searchParams;
  const screen = view === 'farmers' || view === 'officers' ||
    view === 'suppliers' || view === 'settings' ? view : 'all';
  const showFarmers = screen === 'all' || screen === 'farmers';
  const showOfficers = screen === 'all' || screen === 'officers';
  const invitations = activation.filter((item) =>
    item.role === 'FARMER' ? showFarmers : showOfficers,
  );
  const headings = {
    all: ['Mitra dan penugasan', 'Kelola petani, petugas, dan kios di ruang kerja perusahaan.'],
    farmers: ['Petani Mitra', 'Kelola profil petani, lahan, dan petugas penanggung jawab.'],
    officers: ['Petugas Lapangan', 'Kelola petugas, penugasan, dan batas persetujuan.'],
    suppliers: ['Kios Mitra', 'Kelola jaringan kios penyedia sarana produksi pertanian.'],
    settings: ['Pengaturan', 'Kelola profil perusahaan dan informasi kontak.'],
  };
  const activationUrl =
    '/api/v1/companies/current/invitations?companyId=' + companyId;
  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;
  return (
    <>
      <div className="title">
        <div><h1>{headings[screen][0]}</h1><p>{headings[screen][1]}</p></div>
      </div>
      {(showFarmers || showOfficers) && <section className="panel">
        <h2>Aktivasi akun petani dan petugas</h2>
        <div className="fields">
          {showFarmers && <details>
            <summary>Buat akun petani</summary>
            <OperationForm
              url={activationUrl}
              label="Buat akun dan kirim email"
              fixed={{ role: 'FARMER' }}
            >
              <Input name="fullName" label="Nama lengkap" />
              <Input name="email" label="Email" type="email" />
              <Input name="address" label="Alamat petani" />
            </OperationForm>
          </details>}
          {showOfficers && <details>
            <summary>Buat akun petugas</summary>
            <OperationForm
              url={activationUrl}
              label="Buat akun dan kirim email"
              fixed={{ role: 'FIELD_OFFICER' }}
            >
              <Input name="fullName" label="Nama lengkap" />
              <Input name="email" label="Email" type="email" />
            </OperationForm>
          </details>}
        </div>
        {!invitations.length && <p className="hint">Belum ada aktivasi akun.</p>}
        {invitations.map((item) => (
          <details className="mt-4 border-t pt-3" key={item.id}>
            <summary>
              {item.fullName} · {item.role === 'FARMER' ? 'Petani' : 'Petugas'}{' '}
              ·{' '}
              {item.acceptedAt
                ? 'Aktif'
                : item.expiresAt < now
                  ? 'Tautan kedaluwarsa'
                  : item.sentAt
                    ? 'Menunggu konfirmasi'
                    : 'Email belum terkirim'}
            </summary>
            <p className="mt-3">{item.email}</p>
            {!item.acceptedAt && (
              <OperationForm
                url={activationUrl}
                label="Kirim ulang email aktivasi"
                fixed={{ resendId: item.id }}
              />
            )}
          </details>
        ))}
      </section>}
      {showFarmers && <section className="panel">
        <h2>Petani dan lahan</h2>
        {!growers.length && (
          <p className="hint">Belum ada akun petani yang disiapkan.</p>
        )}
        {growers.map((farmer) => (
          <details key={farmer.id} className="mt-4 border-t pt-3">
            <summary>
              {farmer.name} ·{' '}
              {farmer.status === 'active'
                ? 'Aktif'
                : farmer.status === 'pending'
                  ? 'Menunggu aktivasi'
                  : 'Nonaktif'}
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
            {farmer.status !== 'inactive' && (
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
                        .filter(
                          (officer) =>
                            officer.status === 'active' || officer.pending,
                        )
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
            {farmer.status !== 'pending' && (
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
            )}
          </details>
        ))}
      </section>}
      {showOfficers && <section className="panel">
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
      </section>}
      {(screen === 'all' || screen === 'suppliers') && <section className="panel">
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
      </section>}
      {(screen === 'all' || screen === 'settings') && <section className="panel">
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
      </section>}
    </>
  );
}
