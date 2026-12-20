import 'server-only';

import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { overview, type Scope } from '@/server/repositories/contracts';
import { listAgentRuns } from '@/server/agent/state-manager';
import { listNotifications } from '@/server/services/notifications';
import { tradeRows } from '@/server/services/procurement';

export async function companyAgentRuns(companyId: string, limit: number) {
  const [schema] = await db().execute<{ ready: boolean }>(sql`
    select to_regclass('public.agent_runs') is not null as ready
  `);
  return schema.ready ? listAgentRuns({ companyId, limit }) : null;
}

export async function companyDashboard(companyId: string, userId: string) {
  const scope: Scope = { role: 'admin', companyId, userId };
  const [summary, stages, capital, parcels, runs, trade, inbox] =
    await Promise.all([
      overview(companyId),
      db().execute<{ stage: string; total: number }>(sql`
        select coalesce(latest.stage, 'Belum ada laporan') as stage,
          count(*)::integer as total
        from farms f
        join company_farmers cf
          on cf.company_id = f.company_id and cf.farmer_id = f.farmer_id
        left join lateral (
          select r.stage
          from farm_reports r
          join contracts c on c.id = r.contract_id
          where c.company_id = f.company_id and c.farm_id = f.id
            and c.status = 'ACTIVE' and r.status = 'VERIFIED'
          order by r.created_at desc, r.id desc
          limit 1
        ) latest on true
        where f.company_id = ${companyId} and f.status = 'active'
          and cf.partnership_status = 'active'
        group by 1
        order by 2 desc, 1
      `),
      db().execute<{ month: string; reserved: string; disbursed: string }>(sql`
        with months as (
          select generate_series(
            date_trunc('month', now() at time zone 'Asia/Jakarta') - interval '4 months',
            date_trunc('month', now() at time zone 'Asia/Jakarta'),
            interval '1 month'
          ) as month
        ), totals as (
          select date_trunc('month', t.created_at at time zone 'Asia/Jakarta') as month,
            sum(t.amount) filter (where t.transaction_type = 'RESERVE') as reserved,
            sum(t.amount) filter (where t.transaction_type = 'DISBURSE') as disbursed
          from escrow_transactions t
          join escrow_accounts a on a.id = t.escrow_account_id
          join contracts c on c.id = a.contract_id
          where c.company_id = ${companyId}
            and t.created_at >= ((select min(month) from months) at time zone 'Asia/Jakarta')
          group by 1
        )
        select to_char(month, 'YYYY-MM') as month,
          coalesce(reserved, 0)::text as reserved, coalesce(disbursed, 0)::text as disbursed
        from months left join totals using (month)
        order by months.month
      `),
      db().execute<{ id: string; name: string; latitude: string; longitude: string }>(sql`
        select id, name, latitude, longitude from farms
        where company_id = ${companyId} and status = 'active'
        order by name, id limit 4
      `),
      companyAgentRuns(companyId, 3),
      tradeRows(scope),
      listNotifications(userId, companyId),
    ]);
  return { ...summary, stages, capital, parcels, runs, trade, inbox };
}
