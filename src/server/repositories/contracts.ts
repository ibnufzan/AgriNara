import {
  and,
  desc,
  eq,
  getTableColumns,
  ilike,
  isNull,
  ne,
  or,
  sql,
} from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '@/db';
import {
  contracts,
  accounts,
  amendments,
  assignments,
  plans,
  history,
  farms,
} from '@/db/schema/contracts';
import {
  companies,
  companyFarmers,
  companyMembers,
  farmers,
  users,
} from '@/db/schema/identity';
import type { Status } from '@/features/contracts/model';

export type Tx = Parameters<
  Parameters<ReturnType<typeof db>['transaction']>[0]
>[0];
export type Scope = {
  role: 'admin' | 'officer' | 'farmer';
  userId: string;
  companyId?: string;
};
const officer = alias(users, 'officer');

export function parcels(
  companyId: string,
  connection: Tx | ReturnType<typeof db> = db(),
  farmId?: string,
) {
  return connection
    .select({
      id: farms.id,
      farmerId: farmers.id,
      farmer: users.fullName,
      name: farms.name,
      area: farms.area,
      officer: officer.fullName,
    })
    .from(farms)
    .innerJoin(farmers, eq(farmers.id, farms.farmerId))
    .innerJoin(users, eq(users.id, farmers.userId))
    .innerJoin(
      companyFarmers,
      and(
        eq(companyFarmers.companyId, farms.companyId),
        eq(companyFarmers.farmerId, farms.farmerId),
      ),
    )
    .innerJoin(
      assignments,
      and(
        eq(assignments.farmerId, farms.farmerId),
        eq(assignments.companyId, farms.companyId),
        isNull(assignments.endedAt),
      ),
    )
    .innerJoin(companyMembers, eq(companyMembers.id, assignments.officerId))
    .innerJoin(officer, eq(officer.id, companyMembers.userId))
    .where(
      and(
        eq(farms.companyId, companyId),
        farmId ? eq(farms.id, farmId) : undefined,
        eq(farms.status, 'active'),
        eq(farmers.status, 'active'),
        eq(users.status, 'active'),
        eq(companyFarmers.partnershipStatus, 'active'),
        eq(companyMembers.role, 'FIELD_OFFICER'),
        eq(companyMembers.status, 'active'),
        eq(officer.status, 'active'),
      ),
    )
    .orderBy(users.fullName);
}

export function records(
  scope: Scope,
  filter: { id?: string; status?: Status; q?: string } = {},
  connection: Tx | ReturnType<typeof db> = db(),
) {
  const term = '%' + (filter.q ?? '') + '%';
  return connection
    .select({
      ...getTableColumns(contracts),
      farmer: users.fullName,
      farm: farms.name,
      address: farms.address,
      area: farms.area,
      company: companies.name,
      officer: officer.fullName,
    })
    .from(contracts)
    .innerJoin(farms, eq(farms.id, contracts.farmId))
    .innerJoin(farmers, eq(farmers.id, contracts.farmerId))
    .innerJoin(users, eq(users.id, farmers.userId))
    .innerJoin(companies, eq(companies.id, contracts.companyId))
    .innerJoin(
      companyFarmers,
      and(
        eq(companyFarmers.farmerId, farmers.id),
        eq(companyFarmers.companyId, contracts.companyId),
      ),
    )
    .leftJoin(
      assignments,
      and(
        eq(assignments.companyId, contracts.companyId),
        eq(assignments.farmerId, farmers.id),
        isNull(assignments.endedAt),
      ),
    )
    .leftJoin(companyMembers, eq(companyMembers.id, assignments.officerId))
    .leftJoin(officer, eq(officer.id, companyMembers.userId))
    .where(
      and(
        eq(companies.status, 'active'),
        scope.role === 'farmer'
          ? and(
              eq(farmers.userId, scope.userId),
              eq(farmers.status, 'active'),
              eq(companyFarmers.partnershipStatus, 'active'),
              ne(contracts.status, 'DRAFT'),
            )
          : eq(contracts.companyId, scope.companyId!),
        scope.role === 'officer'
          ? and(
              eq(companyMembers.userId, scope.userId),
              eq(companyMembers.status, 'active'),
              eq(companyMembers.role, 'FIELD_OFFICER'),
              eq(companyFarmers.partnershipStatus, 'active'),
              ne(contracts.status, 'DRAFT'),
            )
          : undefined,
        filter.id ? eq(contracts.id, filter.id) : undefined,
        filter.status ? eq(contracts.status, filter.status) : undefined,
        filter.q
          ? or(
              ilike(contracts.number, term),
              ilike(contracts.crop, term),
              ilike(users.fullName, term),
              ilike(farms.name, term),
            )
          : undefined,
      ),
    )
    .orderBy(desc(contracts.updatedAt));
}

export async function detail(scope: Scope, id: string) {
  const [contract] = await records(scope, { id });
  if (!contract) return null;
  const [[plan], [balance], events, changes] = await Promise.all([
    db().select().from(plans).where(eq(plans.contractId, id)),
    db().select().from(accounts).where(eq(accounts.contractId, id)),
    db()
      .select({
        action: history.action,
        date: history.createdAt,
        actor: users.fullName,
        details: history.details,
      })
      .from(history)
      .innerJoin(users, eq(history.actorId, users.id))
      .where(eq(history.contractId, id))
      .orderBy(desc(history.createdAt)),
    db()
      .select()
      .from(amendments)
      .where(eq(amendments.contractId, id))
      .orderBy(desc(amendments.version)),
  ]);
  return { contract, plan, balance, events, changes };
}

export async function overview(companyId: string) {
  const [stats] = await db().execute<Record<string, string>>(sql`
 select
 (select count(*) from company_farmers p join farmers f on f.id=p.farmer_id
 join users u on u.id=f.user_id where p.company_id=${companyId}
 and p.partnership_status='active' and f.status='active' and u.status='active') farmers,
 (select count(*) from company_members m join users u on u.id=m.user_id
 where m.company_id=${companyId} and m.status='active' and u.status='active'
 and m.role='FIELD_OFFICER') officers,
 (select count(*) from company_suppliers p join suppliers s on s.id=p.supplier_id
 where p.company_id=${companyId} and p.partnership_status='active' and s.status='active') suppliers,
 (select count(*) from procurement_requests r join contracts k on k.id=r.contract_id
 where k.company_id=${companyId} and r.status='PENDING_APPROVAL') pending,
 count(*) filter(where c.status='ACTIVE') active,
 coalesce(sum(a.total_allocated),0)::text allocated,
 coalesce(sum(a.available_balance),0)::text available,
 coalesce(sum(a.reserved_balance),0)::text reserved,
 coalesce(sum(a.disbursed_balance),0)::text disbursed,
 coalesce(sum(a.returned_balance),0)::text returned
 from contracts c left join escrow_accounts a on a.contract_id=c.id
 where c.company_id=${companyId}`);
  const targets = await db()
    .select({
      crop: contracts.crop,
      unit: contracts.unit,
      total: sql<string>`sum(${contracts.target})::text`,
    })
    .from(contracts)
    .where(
      and(eq(contracts.companyId, companyId), eq(contracts.status, 'ACTIVE')),
    )
    .groupBy(contracts.crop, contracts.unit);
  const events = await db()
    .select({
      id: contracts.id,
      number: contracts.number,
      action: history.action,
      date: history.createdAt,
      actor: users.fullName,
    })
    .from(history)
    .innerJoin(contracts, eq(contracts.id, history.contractId))
    .innerJoin(users, eq(users.id, history.actorId))
    .where(eq(contracts.companyId, companyId))
    .orderBy(desc(history.createdAt))
    .limit(5);
  return { stats, targets, events };
}
