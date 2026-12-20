import { Building2, Store } from 'lucide-react';
import { dateLabel } from '@/features/contracts/model';
import { PartnershipStatusBadge } from '@/features/supplier/badges';
import { supplierContext } from '@/features/supplier/data';

export default async function SupplierProfilePage() {
  const { account, supplier, partnerships } = await supplierContext();

  return (
    <>
      <div className="title">
        <div>
          <p className="text-sm text-[#52685e]">Kios dan keuangan</p>
          <h1>Profil kios</h1>
        </div>
      </div>

      <section className="panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2">
            <Store size={19} aria-hidden="true" />
            <span>Identitas kios</span>
          </h2>
          <PartnershipStatusBadge status={supplier.status} />
        </div>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs text-[#52685e]">Nama kios</dt>
            <dd className="text-sm text-[#113e30]">{supplier.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#52685e]">Kode kios</dt>
            <dd className="text-sm text-[#113e30]">
              {supplier.supplierCode ?? '-'}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#52685e]">Alamat</dt>
            <dd className="text-sm text-[#113e30]">{supplier.address}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#52685e]">Nomor telepon</dt>
            <dd className="text-sm text-[#113e30] tabular-nums">
              {supplier.phone}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#52685e]">Koordinat lokasi</dt>
            <dd className="text-sm text-[#113e30] tabular-nums">
              {supplier.latitude}, {supplier.longitude}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#52685e]">Akun pengelola</dt>
            <dd className="text-sm text-[#113e30]">
              {account.fullName} ({account.email})
            </dd>
          </div>
        </dl>

        <p className="border-t border-[#dfe7e1] pt-3 text-xs text-[#52685e]">
          Pembaruan data profil kios dan jam operasional akan tersedia setelah
          endpoint perubahan profil kios diaktifkan pada backend.
        </p>
      </section>

      <section className="panel space-y-4">
        <h2 className="flex items-center gap-2">
          <Building2 size={19} aria-hidden="true" />
          <span>Kemitraan perusahaan</span>
        </h2>

        {!partnerships.length ? (
          <p className="text-sm text-[#52685e]">
            Kios Anda belum terhubung dengan perusahaan mitra. Hubungi admin
            perusahaan untuk mengaktifkan kerja sama kios.
          </p>
        ) : (
          <div className="scroll">
            <table className="!mt-0">
              <thead>
                <tr>
                  <th>Perusahaan</th>
                  <th>Industri</th>
                  <th>Alamat</th>
                  <th>Tanggal disetujui</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {partnerships.map((partner) => (
                  <tr key={partner.id}>
                    <td className="font-medium text-[#113e30]">
                      {partner.companyName}
                    </td>
                    <td>{partner.industry}</td>
                    <td>{partner.address}</td>
                    <td>
                      {partner.approvedAt
                        ? dateLabel(partner.approvedAt)
                        : '-'}
                    </td>
                    <td>
                      <PartnershipStatusBadge
                        status={partner.partnershipStatus}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
