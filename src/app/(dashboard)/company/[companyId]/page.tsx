import Link from 'next/link';
import {
  FileCheck2,
  UsersRound,
  ClipboardList,
  Store,
  Plus,
  ArrowUpRight,
} from 'lucide-react';
import { requireCompany } from '@/server/auth/route-access';
import { overview, records } from '@/server/repositories/contracts';
import {
  actionNames,
  dateLabel,
  money,
  type Action,
} from '@/features/contracts/model';
import { ContractList } from '@/features/contracts/list';

export default async function Dashboard({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const { userId } = await requireCompany(companyId, 'COMPANY_ADMIN');
  const [{ stats, targets, events }, rows] = await Promise.all([
    overview(companyId),
    records({ role: 'admin', companyId, userId }).limit(5),
  ]);
  const root = '/company/' + companyId + '/contracts';
  const metrics = [
    { name: 'Kontrak aktif', icon: FileCheck2, value: stats.active },
    { name: 'Petani mitra', icon: UsersRound, value: stats.farmers },
    { name: 'Petugas lapangan', icon: ClipboardList, value: stats.officers },
    { name: 'Kios mitra', icon: Store, value: stats.suppliers },
  ];
  const balances = [
    ['Tersedia', stats.available, '#c9f68a'],
    ['Dicadangkan', stats.reserved, '#ffd283'],
    ['Tersalurkan', stats.disbursed, '#81d5c6'],
    ['Dikembalikan', stats.returned, '#c2cad2'],
  ];
  return (
    <>
      <div className="title">
        <div>
          <small>Perusahaan / Ringkasan</small>
          <h1>Ringkasan kemitraan</h1>
        </div>
        <Link href={root + '/new'} className="primary">
          <Plus size={18} />
          Buat kontrak
        </Link>
      </div>
      <section className="metrics">
        {metrics.map(({ name, icon: Icon, value }) => (
          <div key={name}>
            <Icon size={21} />
            <span>{name}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </section>
      <div className="overview">
        <section id="modal" className="funds">
          <h2>Alokasi modal virtual</h2>
          <strong>{money(stats.allocated)}</strong>
          <div className="track" aria-hidden>
            {balances.map(([name, value, color]) => (
              <span
                key={name}
                style={{ background: color, flexGrow: Number(value) }}
              />
            ))}
          </div>
          <div className="balances">
            {balances.map(([name, value, color]) => (
              <div key={name}>
                <span>
                  <i style={{ background: color }} />
                  {name}
                </span>
                <b>{money(value)}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <Link
            className="text-link mb-4"
            href={'/company/' + companyId + '/operations'}
          >
            {stats.pending} pengadaan menunggu persetujuan{' '}
            <ArrowUpRight size={16} />
          </Link>
          <h2>Target produksi</h2>
          {targets.length ? (
            targets.map((t) => (
              <p className="pair" key={t.crop + t.unit}>
                {t.crop}
                <strong>
                  {Number(t.total).toLocaleString('id-ID')} {t.unit}
                </strong>
              </p>
            ))
          ) : (
            <p className="hint">
              Target produksi akan muncul saat kontrak pertama aktif.
            </p>
          )}
        </section>
      </div>
      <section className="panel">
        <div className="pair">
          <h2>Kontrak terkini</h2>
          <Link href={root} className="text-link">
            Lihat semua <ArrowUpRight size={16} />
          </Link>
        </div>
        <ContractList rows={rows} root={root} />
      </section>
      <section id="aktivitas" className="panel">
        <h2>Aktivitas terbaru</h2>
        {events.length ? (
          events.map((item, index) => (
            <Link
              className="pair event"
              key={index}
              href={root + '/' + item.id}
            >
              <span>
                {item.actor} · {actionNames[item.action as Action]}
                <small>{item.number}</small>
              </span>
              {dateLabel(item.date)}
            </Link>
          ))
        ) : (
          <p className="hint">Belum ada aktivitas kontrak.</p>
        )}
      </section>
    </>
  );
}
