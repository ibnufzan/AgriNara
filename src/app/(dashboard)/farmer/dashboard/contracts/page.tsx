import Link from 'next/link';
import { dateLabel, money, statusNames } from '@/features/contracts/model';
import {
  ContractDecisionButtons,
  HarvestReportForm,
} from '@/features/farmer/actions';
import { farmerContext } from '@/features/farmer/data';
import { records } from '@/server/repositories/contracts';

export default async function FarmerContractsPage() {
  const { scope } = await farmerContext();
  const rows = await records(scope);

  return (
    <>
      <div className="title">
        <div>
          <h1>Kontrak saya</h1>
          <p className="mt-1 text-sm text-[#52685e]">
            Tinjau ketentuan kemitraan, setujui kontrak baru dari pabrik, dan
            laporkan hasil panen.
          </p>
        </div>
      </div>

      {!rows.length ? (
        <section className="panel">
          <div className="empty">
            <p className="font-medium text-[#113e30]">
              Belum ada kontrak kemitraan.
            </p>
            <p className="text-xs text-[#52685e]">
              Kontrak akan tampil di sini setelah admin perusahaan mengirim
              kesepakatan kepada akun Anda.
            </p>
          </div>
        </section>
      ) : (
        <div className="space-y-5">
          {rows.map((contract) => (
            <article key={contract.id} className="panel">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dfe7e1] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2>
                      {contract.number} · {contract.crop}
                    </h2>
                    <span className={'tag ' + contract.status}>
                      {statusNames[contract.status]}
                    </span>
                  </div>
                  <small className="mt-1">
                    {contract.company} · {contract.farm} ({contract.area} ha)
                  </small>
                </div>
                <div className="text-left sm:text-right">
                  <small>Modal virtual</small>
                  <strong className="text-lg text-[#113e30] tabular-nums">
                    {money(contract.budget)}
                  </strong>
                </div>
              </div>

              <dl className="fields sm:!grid-cols-4">
                <div>
                  <dt>Varietas</dt>
                  <dd>{contract.variety ?? 'Tidak dicatat'}</dd>
                </div>
                <div>
                  <dt>Target panen</dt>
                  <dd className="tabular-nums">
                    {Number(contract.target).toLocaleString('id-ID')}{' '}
                    {contract.unit}
                  </dd>
                </div>
                <div>
                  <dt>Periode</dt>
                  <dd>
                    {dateLabel(contract.start)} sampai{' '}
                    {dateLabel(contract.harvest)}
                  </dd>
                </div>
                <div>
                  <dt>Petugas pendamping</dt>
                  <dd>{contract.officer ?? 'Belum ditugaskan'}</dd>
                </div>
              </dl>

              <div className="border-t border-[#dfe7e1] pt-3 text-xs leading-relaxed text-[#113e30]">
                <p>
                  <strong>Ketentuan penyerahan:</strong>{' '}
                  {contract.terms.delivery}
                </p>
                <p className="mt-1">
                  <strong>Mekanisme harga:</strong> {contract.terms.price}
                </p>
              </div>

              {contract.status === 'PENDING_ACCEPTANCE' && (
                <ContractDecisionButtons contractId={contract.id} />
              )}

              {contract.status === 'ACTIVE' && contract.actualYield === null && (
                <HarvestReportForm
                  contractId={contract.id}
                  unit={contract.unit}
                />
              )}

              {contract.actualYield !== null && (
                <p className="mt-3 rounded-xl bg-[#daf4df] p-3 text-xs text-[#11633b]">
                  Hasil panen dilaporkan:{' '}
                  <strong className="tabular-nums">
                    {Number(contract.actualYield).toLocaleString('id-ID')}{' '}
                    {contract.unit}
                  </strong>{' '}
                  {contract.verifiedBy
                    ? '· Sudah diverifikasi petugas.'
                    : '· Menunggu verifikasi petugas.'}
                </p>
              )}

              <div className="mt-4">
                <Link
                  href={'/farmer/dashboard/contracts/' + contract.id}
                  className="text-link min-h-[44px] text-sm"
                >
                  Lihat rincian lengkap kontrak
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
