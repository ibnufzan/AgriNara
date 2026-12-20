import Link from 'next/link';
import { Coins, LockKeyhole, Receipt, Wallet } from 'lucide-react';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, contracts, ledger } from '@/db/schema/contracts';
import { requireCompany } from '@/server/auth/route-access';
import { dateLabel, money } from '@/features/contracts/model';

export default async function Escrow({
  params,
  searchParams,
}: {
  params: Promise<{ companyId: string }>;
  searchParams: Promise<{ account?: string }>;
}) {
  const { companyId } = await params;
  await requireCompany(companyId, 'COMPANY_ADMIN');
  const id = z.uuid().safeParse((await searchParams).account).data;
  const rows = await db()
    .select({
      account: accounts,
      contract: contracts.number,
      contractId: contracts.id,
    })
    .from(accounts)
    .innerJoin(contracts, eq(contracts.id, accounts.contractId))
    .where(eq(contracts.companyId, companyId))
    .orderBy(desc(accounts.createdAt));
  const selected = rows.find(({ account }) => account.id === id);
  const events = selected
    ? await db()
        .select()
        .from(ledger)
        .where(and(eq(ledger.accountId, selected.account.id)))
        .orderBy(desc(ledger.createdAt))
        .limit(100)
    : [];
  const root = '/company/' + companyId;
  const totals = rows.reduce(
    (sum, { account }) => ({
      total: sum.total + account.total,
      available: sum.available + account.available,
      reserved: sum.reserved + account.reserved,
      disbursed: sum.disbursed + account.disbursed,
    }),
    { total: 0n, available: 0n, reserved: 0n, disbursed: 0n },
  );
  const metrics = [
    ['Total Modal Virtual', Coins, totals.total, 'green'],
    ['Tersedia', Wallet, totals.available, 'green'],
    ['Dicadangkan', LockKeyhole, totals.reserved, 'amber'],
    ['Tersalurkan', Receipt, totals.disbursed, 'blue'],
  ] as const;

  return (
    <>
      <div className="title">
        <div><h1>Modal & Escrow</h1><p>Kelola alokasi modal virtual dan riwayat transaksi.</p></div>
      </div>
      <section className="company-metrics" aria-label="Ringkasan saldo escrow">
        {metrics.map(([label, Icon, value, tone]) => (
          <div key={label} className={`company-metric tone-${tone}`}>
            <span className="company-metric-icon"><Icon size={25} aria-hidden /></span>
            <span className="company-metric-copy"><span>{label}</span><strong>{money(value)}</strong></span>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Rekening per kontrak</h2>
        {!rows.length && (
          <p className="hint">Rekening dibuat saat kontrak diaktifkan.</p>
        )}
        {rows.map(({ account, contract }) => (
          <Link
            key={account.id}
            className="pair event"
            href={root + '/escrow?account=' + account.id}
          >
            {contract} · {account.closedAt ? 'Ditutup' : 'Aktif'}
            <strong>{money(account.available)} tersedia</strong>
          </Link>
        ))}
      </section>
      {selected && (
        <section className="panel">
          <div className="pair">
            <h2>Mutasi {selected.contract}</h2>
            <Link
              className="text-link"
              href={root + '/contracts/' + selected.contractId}
            >
              Lihat kontrak
            </Link>
          </div>
          <dl className="fields">
            {(
              [
                ['Tersedia', selected.account.available],
                ['Dicadangkan', selected.account.reserved],
                ['Tersalurkan', selected.account.disbursed],
                ['Dikembalikan', selected.account.returned],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{money(value)}</dd>
              </div>
            ))}
          </dl>
          {events.map((event) => (
            <details key={event.id} className="mt-4 border-t pt-3">
              <summary>
                {dateLabel(event.createdAt)} · {event.kind} ·{' '}
                {money(event.amount)}
              </summary>
              <p className="mt-2 break-all">{event.reference}</p>
            </details>
          ))}
        </section>
      )}
    </>
  );
}
