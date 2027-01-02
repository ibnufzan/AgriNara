import { notify } from './notifications';
import { desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import {
  contracts,
  accounts,
  ledger,
  history,
  plans,
  amendments,
} from '@/db/schema/contracts';
import {
  draft,
  material,
  quantity,
  transitions,
  type Action,
} from '@/features/contracts/model';
import {
  parcels,
  records,
  type Scope,
  type Tx,
} from '@/server/repositories/contracts';

export class ContractError extends Error {
  constructor(
    message: string,
    public status = 409,
  ) {
    super(message);
  }
}
function check(
  condition: unknown,
  message = 'Tindakan tidak tersedia untuk status ini.',
): asserts condition {
  if (!condition) throw new ContractError(message);
}

async function saveDraft(tx: Tx, scope: Scope, input: unknown, id?: string) {
  const {
    farmId,
    crop,
    variety,
    start,
    harvest,
    target,
    unit,
    budget,
    delivery,
    price,
    ...plan
  } = draft.parse(input);
  const [farm] = await parcels(scope.companyId!, tx, farmId).for('share');
  check(farm, 'Pilih lahan aktif dengan petani dan petugas yang masih aktif.');
  const fields = {
    farmId,
    farmerId: farm.farmerId,
    crop,
    variety,
    start,
    harvest,
    target,
    unit,
    budget: BigInt(budget),
    terms: { delivery, price },
  };
  if (id) {
    await tx.update(contracts).set(fields).where(eq(contracts.id, id));
    await tx.update(plans).set(plan).where(eq(plans.contractId, id));
    return id;
  }
  const [created] = await tx
    .insert(contracts)
    .values({
      ...fields,
      companyId: scope.companyId!,
      createdBy: scope.userId,
      number: 'AGR-' + crypto.randomUUID().slice(0, 13).toUpperCase(),
    })
    .returning({ id: contracts.id });
  await tx.insert(plans).values({ ...plan, contractId: created.id });
  return created.id;
}

function snapshot(account: typeof accounts.$inferSelect) {
  return {
    total: String(account.total),
    available: String(account.available),
    reserved: String(account.reserved),
    disbursed: String(account.disbursed),
    returned: String(account.returned),
  };
}
async function postBalance(
  tx: Tx,
  scope: Scope,
  id: string,
  kind: 'ALLOCATION' | 'ADJUSTMENT' | 'RETURN',
  budget: bigint,
  reference: string,
) {
  const [previous] = await tx
    .select()
    .from(accounts)
    .where(eq(accounts.contractId, id))
    .for('update');
  if (kind === 'ALLOCATION') check(!previous);
  else check(previous && !previous.closedAt, 'Rekening virtual tidak aktif.');
  let amount = budget;
  let current;
  if (previous) {
    const closing = kind === 'RETURN';
    if (closing)
      check(
        previous.reserved === 0n,
        'Masih ada reservasi yang perlu diselesaikan.',
      );
    amount = closing ? -previous.available : budget - previous.total;
    check(
      previous.available + amount >= 0n,
      'Anggaran lebih kecil dari modal yang sudah digunakan atau dicadangkan.',
    );
    [current] = await tx
      .update(accounts)
      .set({
        total: closing ? previous.total : budget,
        available: previous.available + amount,
        ...(closing
          ? { closedAt: new Date(), returned: previous.returned - amount }
          : {}),
      })
      .where(eq(accounts.id, previous.id))
      .returning();
  } else {
    [current] = await tx
      .insert(accounts)
      .values({ contractId: id, total: budget, available: budget })
      .returning();
  }
  if (amount !== 0n)
    await tx.insert(ledger).values({
      accountId: current.id,
      reference,
      kind,
      amount: amount < 0n ? -amount : amount,
      before: previous ? snapshot(previous) : {},
      after: snapshot(current),
      createdBy: scope.userId,
    });
}

export async function executeContract(
  tx: Tx,
  scope: Scope,
  action: Action,
  input: Record<string, unknown>,
  id?: string,
) {
  const farmerActions: Action[] = [
    'accept',
    'reject',
    'harvest',
    'accept-amendment',
    'reject-amendment',
  ];
  const role = farmerActions.includes(action)
    ? 'farmer'
    : action === 'verify'
      ? 'officer'
      : 'admin';
  if (scope.role !== role) throw new ContractError('Akses ditolak.', 403);
  const [allowed] = await tx.execute(sql`
 select u.id from users u where u.id=${scope.userId} and u.status='active'
 and ${
   role === 'farmer'
     ? sql`true`
     : sql`exists(select 1 from company_members m join companies c on c.id=m.company_id
 where m.user_id=u.id and m.company_id=${scope.companyId} and c.status='active'
 and m.status='active' and m.role=${role === 'admin' ? 'COMPANY_ADMIN' : 'FIELD_OFFICER'})`
 }
 for share`);
  if (!allowed) throw new ContractError('Akses ditolak.', 403);
  let details: unknown = {};
  if (action === 'create') {
    check(!id);
    id = await saveDraft(tx, scope, input);
  } else {
    const key = z.uuid().parse(id);
    const [row] = await records(scope, { id: key }, tx).for('update', {
      of: contracts,
    });
    if (!row) throw new ContractError('Kontrak tidak ditemukan.', 404);
    const [change] = await tx
      .select()
      .from(amendments)
      .where(eq(amendments.contractId, key))
      .orderBy(desc(amendments.version))
      .limit(1);
    const pending = change && !change.appliedAt && !change.rejectedAt;
    const update = (values: Partial<typeof contracts.$inferInsert>) =>
      tx.update(contracts).set(values).where(eq(contracts.id, key));
    if (action === 'edit') {
      check(row.status === 'DRAFT');
      await saveDraft(tx, scope, input, key);
    } else if (action === 'harvest') {
      check(row.status === 'ACTIVE' && !row.verifiedBy);
      const actualYield = quantity.parse(input.actualYield);
      await update({ actualYield });
      details = { actualYield };
    } else if (action === 'verify') {
      check(
        row.status === 'ACTIVE' && row.actualYield !== null && !row.verifiedBy,
      );
      check(
        row.actualYield === input.actualYield,
        'Laporan panen berubah. Periksa kembali.',
      );
      await update({ verifiedBy: scope.userId });
      details = { actualYield: row.actualYield };
    } else if (action === 'amendments') {
      check(row.status === 'ACTIVE' && !pending);
      const changes = material.parse(input);
      const reason = z.string().trim().min(1).max(1000).parse(input.reason);
      await tx.insert(amendments).values({
        contractId: key,
        changes,
        reason,
        version: (change?.version ?? 0) + 1,
        proposedBy: scope.userId,
      });
      details = { changes, reason };
    } else if (
      action === 'accept-amendment' ||
      action === 'reject-amendment' ||
      action === 'apply'
    ) {
      check(
        row.status === 'ACTIVE' && pending && change.id === input.amendmentId,
      );
      if (action === 'apply') {
        check(change.acceptedAt);
        const { target, budget, delivery, price } = change.changes;
        await postBalance(
          tx,
          scope,
          key,
          'ADJUSTMENT',
          BigInt(budget),
          change.id,
        );
        await update({
          target,
          budget: BigInt(budget),
          terms: { delivery, price },
        });
        await tx
          .update(amendments)
          .set({ appliedAt: new Date() })
          .where(eq(amendments.id, change.id));
      } else {
        check(!change.acceptedAt);
        await tx
          .update(amendments)
          .set(
            action === 'accept-amendment'
              ? { acceptedAt: new Date() }
              : { rejectedAt: new Date() },
          )
          .where(eq(amendments.id, change.id));
      }
      details = { version: change.version };
    } else {
      const status = transitions[row.status]?.[action];
      check(status);
      const patch: Partial<typeof contracts.$inferInsert> = { status };
      if (action === 'accept') patch.acceptedAt = new Date();
      if (['send', 'activate', 'resume'].includes(action)) {
        const [farm] = await parcels(row.companyId, tx, row.farmId).for(
          'share',
        );
        const [plan] = await tx
          .select()
          .from(plans)
          .where(eq(plans.contractId, key));
        check(farm && plan, 'Lengkapi penugasan, lahan, dan rencana budidaya.');
      }
      if (action === 'activate') {
        check(row.acceptedAt);
        await postBalance(
          tx,
          scope,
          key,
          'ALLOCATION',
          row.budget,
          'allocation:' + key,
        );
        patch.activatedAt = new Date();
      }
      if (action === 'complete') {
        check(
          row.verifiedBy && !pending,
          'Verifikasi panen dan selesaikan perubahan kontrak terlebih dahulu.',
        );
        await postBalance(tx, scope, key, 'RETURN', row.budget, 'close:' + key);
        patch.completedAt = new Date();
      }
      await update(patch);
      details = { from: row.status, to: status };
      const context = {
        companyId: row.companyId,
        id: key,
        farmerId: row.farmerId,
        detail: `${row.number} (${row.crop})`,
      };
      if (action === 'send') await notify(tx, 'contract.sent', context);
      if (action === 'accept') await notify(tx, 'contract.accepted', context);
      if (action === 'activate') await notify(tx, 'contract.active', context);
    }
    id = key;
  }
  await tx
    .insert(history)
    .values({ contractId: id, actorId: scope.userId, action, details });
  return { id };
}
export function mutate(
  scope: Scope,
  action: Action,
  input: Record<string, unknown>,
  id?: string,
) {
  return db().transaction((tx) =>
    executeContract(tx, scope, action, input, id),
  );
}
