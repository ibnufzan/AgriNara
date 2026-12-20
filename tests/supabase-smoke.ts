import assert from 'node:assert/strict';
import { loadEnvConfig } from '@next/env';
import { and, eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  accounts,
  amendments,
  assignments,
  farms,
  ledger,
} from '@/db/schema/contracts';
import {
  companies,
  companyFarmers,
  companyMembers,
  companySuppliers,
  farmers,
  suppliers,
  users,
} from '@/db/schema/identity';
import { notifications } from '@/db/schema/notifications';
import {
  markNotificationsRead,
  unreadNotifications,
} from '@/server/services/notifications';
import { orders, productStock } from '@/db/schema/operations';
import type { Action } from '@/features/contracts/model';
import { records, type Scope } from '@/server/repositories/contracts';
import { ContractError, executeContract } from '@/server/services/contracts';
import { reportAction } from '@/server/services/monitoring';
import {
  addReportAttachment,
  reportAttachmentUrl,
  type PhotoStorage,
} from '@/server/services/report-attachments';
import { acceptInvitation, changePartner } from '@/server/services/partners';
import {
  changeOrder,
  createProcurement,
  decideProcurement,
  type SupplierScope,
} from '@/server/services/procurement';

loadEnvConfig(process.cwd());

async function verify() {
  const rollback = new Error('Roll back synthetic records');
  const id = () => crypto.randomUUID();
  const companyId = id();
  const farmerId = id();
  const farmId = id();
  const memberId = id();
  const supplierId = id();
  const foreignId = id();
  const admin = { role: 'admin', userId: id(), companyId } as const;
  const other = { ...admin, companyId: foreignId };
  const farmer = { role: 'farmer', userId: id() } as const;
  const officer = { role: 'officer', userId: id(), companyId } as const;
  const supplier: SupplierScope = {
    role: 'supplier',
    userId: id(),
    supplierId,
  };

  await db()
    .transaction(async (tx) => {
      await tx.execute(sql`set local statement_timeout = '15s'`);
      await tx.execute(sql`set local lock_timeout = '5s'`);
      for (const actor of [admin, farmer, officer, supplier]) {
        await tx.execute(
          sql`insert into auth.users(id) values (${actor.userId})`,
        );
        await tx.insert(users).values({
          id: actor.userId,
          fullName: 'Smoke ' + actor.role,
          email: actor.userId + '@example.invalid',
        });
      }
      await tx.insert(companies).values(
        [companyId, foreignId].map((company) => ({
          id: company,
          name: 'Smoke test',
          industry: 'Pangan',
          address: 'Smoke',
          email: company + '@example.invalid',
        })),
      );
      await tx.insert(companyMembers).values([
        { companyId, userId: admin.userId, role: 'COMPANY_ADMIN' },
        { companyId: foreignId, userId: admin.userId, role: 'COMPANY_ADMIN' },
        {
          id: memberId,
          companyId,
          userId: officer.userId,
          role: 'FIELD_OFFICER',
        },
      ]);
      await tx
        .insert(farmers)
        .values({ id: farmerId, userId: farmer.userId, address: 'Smoke' });
      await tx.insert(companyFarmers).values({
        companyId,
        farmerId,
        partnershipStatus: 'active',
      });
      await tx.insert(farms).values({
        id: farmId,
        companyId,
        farmerId,
        name: 'Lahan uji',
        address: 'Smoke',
        area: '2',
        latitude: '-6',
        longitude: '110',
      });
      await tx.insert(assignments).values({
        companyId,
        farmerId,
        officerId: memberId,
        assignedBy: admin.userId,
      });
      const draft = {
        farmId,
        crop: 'Cabai',
        target: '1000',
        unit: 'kg',
        budget: '9000000',
        delivery: 'Serahkan hasil panen',
        price: 'Harga kontrak',
        start: '2026-06-01',
        harvest: '2026-11-01',
        name: 'Uji rencana',
        source: 'Data sintetis',
        validator: 'Smoke',
        validatedAt: '2025-01-01',
        activities: 'Uji kegiatan',
      };
      const contract = await executeContract(tx, admin, 'create', draft);
      const contractId = contract.id!;
      const step = (
        actor: Scope,
        action: Action,
        input: Record<string, unknown> = {},
      ) => executeContract(tx, actor, action, input, contractId);
      assert.equal((await records(farmer, { id: contractId }, tx)).length, 0);
      assert.equal((await records(other, { id: contractId }, tx)).length, 0);
      await assert.rejects(step(other, 'send'), ContractError);
      await step(admin, 'send');
      await assert.rejects(step(admin, 'activate'), ContractError);
      await step(farmer, 'accept');
      await step(admin, 'activate');
      await assert.rejects(step(admin, 'activate'), ContractError);
      await step(admin, 'suspend');
      await step(admin, 'resume');
      await assert.rejects(
        changePartner(
          admin,
          'farmer-status',
          {
            farmerId,
            status: 'inactive',
          },
          tx,
        ),
        ContractError,
      );

      await step(admin, 'amendments', {
        ...draft,
        budget: '9500000',
        reason: 'Smoke',
      });
      const [amendment] = await tx
        .select()
        .from(amendments)
        .where(eq(amendments.contractId, contractId));
      const change = { amendmentId: amendment.id };
      await assert.rejects(step(admin, 'apply', change), ContractError);
      await step(farmer, 'accept-amendment', change);
      await step(admin, 'apply', change);

      const inviteEmail = id() + '@example.invalid';
      const identity = { id: id(), email: inviteEmail };
      await tx.execute(sql`insert into auth.users(id) values (${identity.id})`);
      const invite = await changePartner(
        admin,
        'invite',
        {
          role: 'FARMER',
          email: inviteEmail,
        },
        tx,
      );
      assert.ok(invite.url);
      const token = new URL(invite.url).searchParams.get('token');
      assert.ok(token);
      const acceptance = { token, fullName: 'Smoke Invite', address: 'Smoke' };
      await assert.rejects(
        acceptInvitation(
          {
            ...identity,
            email: 'wrong@example.invalid',
          },
          acceptance,
          tx,
        ),
        ContractError,
      );
      await acceptInvitation(identity, acceptance, tx);
      await assert.rejects(
        acceptInvitation(identity, acceptance, tx),
        ContractError,
      );

      await tx.insert(suppliers).values({
        id: supplierId,
        userId: supplier.userId,
        name: 'Kios Uji',
        address: 'Smoke',
        latitude: '0',
        longitude: '0',
        phone: '0800',
      });
      await changePartner(
        admin,
        'supplier-add',
        {
          email: supplier.userId + '@example.invalid',
        },
        tx,
      );
      const [membership] = await tx
        .select()
        .from(companySuppliers)
        .where(
          and(
            eq(companySuppliers.supplierId, supplierId),
            eq(companySuppliers.companyId, companyId),
          ),
        );
      await changePartner(
        admin,
        'supplier-status',
        {
          id: membership.id,
          status: 'active',
        },
        tx,
      );
      await changePartner(
        admin,
        'officer',
        {
          memberId,
          status: 'active',
          limit: '8000000',
        },
        tx,
      );
      const [product] = await tx
        .insert(productStock)
        .values({
          supplierId,
          name: 'Barang uji',
          unit: 'kg',
          unitPrice: 100000n,
          available: '25',
        })
        .returning();
      const report = await reportAction(
        farmer,
        'create',
        {
          contractId,
          stage: 'Tanam',
          notes: 'Laporan sintetis',
          risk: 'LOW',
        },
        undefined,
        tx,
      );
      await assert.rejects(
        reportAction(other, 'VERIFIED', { notes: 'Smoke' }, report.id, tx),
        ContractError,
      );
      const photos = new Set<string>();
      const storage: PhotoStorage = {
        async upload(path) {
          photos.add(path);
        },
        async remove(path) {
          photos.delete(path);
        },
        async readUrl(path) {
          assert.ok(photos.has(path));
          return 'https://example.invalid/signed-preview';
        },
      };
      const provider = () => storage;
      const png = Uint8Array.from(
        Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+e' +
            'l2cAAAAASUVORK5CYII=',
          'base64',
        ),
      );
      const file = new File([png], 'photo.png', { type: 'image/png' });
      const invalid = new File(['invalid'], 'photo.png', { type: 'image/png' });
      await assert.rejects(
        addReportAttachment(farmer, report.id, invalid, provider, tx),
        (error) => error instanceof ContractError && error.status === 415,
      );
      await assert.rejects(
        addReportAttachment(other, report.id, file, provider, tx),
        (error) => error instanceof ContractError && error.status === 403,
      );
      const attachment = await addReportAttachment(
        farmer,
        report.id,
        file,
        provider,
        tx,
      );
      const signed = (scope: Scope) =>
        reportAttachmentUrl(scope, report.id, attachment.id, provider, tx);
      await assert.rejects(
        signed(admin),
        (error) => error instanceof ContractError && error.status === 404,
      );
      for (let i = 1; i < 5; i++)
        await addReportAttachment(farmer, report.id, file, provider, tx);
      await assert.rejects(
        addReportAttachment(farmer, report.id, file, provider, tx),
        ContractError,
      );
      assert.equal(photos.size, 5);
      await reportAction(farmer, 'submit', {}, report.id, tx);
      assert.equal(
        await signed(admin),
        'https://example.invalid/signed-preview',
      );
      assert.equal(
        await signed(officer),
        'https://example.invalid/signed-preview',
      );
      await assert.rejects(
        signed(other),
        (error) => error instanceof ContractError && error.status === 404,
      );
      await assert.rejects(
        addReportAttachment(farmer, report.id, file, provider, tx),
        ContractError,
      );
      await reportAction(
        officer,
        'VERIFIED',
        { notes: 'Smoke' },
        report.id,
        tx,
      );
      const proposal = {
        contractId,
        supplierId,
        reportId: report.id,
        rationale: 'Kebutuhan uji',
        items: [{ productId: product.id, quantity: 3 }],
      };
      await assert.rejects(
        createProcurement(
          officer,
          {
            ...proposal,
            items: [{ productId: product.id, quantity: 26 }],
          },
          tx,
        ),
        ContractError,
      );
      const request = await createProcurement(officer, proposal, tx);
      await assert.rejects(
        decideProcurement(
          officer,
          request.id,
          'APPROVED',
          {
            version: id(),
            reason: 'Versi tidak cocok',
          },
          tx,
        ),
        ContractError,
      );
      await decideProcurement(
        officer,
        request.id,
        'APPROVED',
        {
          version: request.version,
          reason: 'Smoke',
        },
        tx,
      );

      const [order] = await tx
        .select()
        .from(orders)
        .where(eq(orders.requestId, request.id));
      const confirmation = await changeOrder(
        supplier,
        order.id,
        'confirm',
        {},
        tx,
      );
      assert.equal(confirmation.voucher, null);
      const [confirmed] = await tx
        .select()
        .from(orders)
        .where(eq(orders.id, order.id));
      await changeOrder(supplier, order.id, 'prepare', {}, tx);
      await changeOrder(supplier, order.id, 'ready', {}, tx);
      await assert.rejects(
        changeOrder(
          supplier,
          order.id,
          'handover',
          {
            voucher: id(),
          },
          tx,
        ),
        ContractError,
      );
      const voucher = { voucher: confirmed.voucher };
      await changeOrder(supplier, order.id, 'handover', voucher, tx);
      await assert.rejects(
        changeOrder(supplier, order.id, 'handover', voucher, tx),
        ContractError,
      );
      await changeOrder(farmer, order.id, 'confirm-receipt', {}, tx);
      await assert.rejects(
        changeOrder(farmer, order.id, 'confirm-receipt', {}, tx),
        ContractError,
      );

      const pending = await createProcurement(officer, proposal, tx);
      await decideProcurement(
        officer,
        pending.id,
        'APPROVED',
        {
          version: pending.version,
          reason: 'Smoke',
        },
        tx,
      );
      const [cancelled] = await tx
        .select()
        .from(orders)
        .where(eq(orders.requestId, pending.id));
      await changeOrder(admin, cancelled.id, 'cancel', {}, tx);
      const [stock] = await tx
        .select()
        .from(productStock)
        .where(eq(productStock.id, product.id));
      assert.equal(stock.reserved, '0');
      assert.equal(stock.available, '22');

      await step(farmer, 'harvest', { actualYield: '950' });
      await step(officer, 'verify', { actualYield: '950' });
      await step(admin, 'complete');
      const [account] = await tx
        .select()
        .from(accounts)
        .where(eq(accounts.contractId, contractId));
      assert.equal(account.available, 0n);
      assert.equal(account.returned, 9200000n);
      assert.equal(account.disbursed, 300000n);
      const entries = await tx
        .select()
        .from(ledger)
        .where(eq(ledger.accountId, account.id));
      assert.equal(entries.length, 7);
      const inbox = await tx
        .select()
        .from(notifications)
        .where(eq(notifications.companyId, companyId));
      const voucherNotice = inbox.find((item) => item.kind === 'voucher.ready');
      assert.equal(voucherNotice?.recipientId, farmer.userId);
      assert.ok(voucherNotice);
      assert.equal(
        voucherNotice.href,
        '/farmer/dashboard/contracts/' + contractId,
      );
      assert.equal(
        await markNotificationsRead(admin.userId, { id: voucherNotice.id }, tx),
        0,
      );
      assert.equal(
        await markNotificationsRead(
          farmer.userId,
          {
            id: voucherNotice.id,
            companyId: foreignId,
          },
          tx,
        ),
        0,
      );
      assert.equal(
        await markNotificationsRead(
          farmer.userId,
          { id: voucherNotice.id },
          tx,
        ),
        1,
      );
      assert.equal(
        await markNotificationsRead(
          farmer.userId,
          { id: voucherNotice.id },
          tx,
        ),
        0,
      );
      assert.ok(await unreadNotifications(admin.userId, companyId, tx));
      assert.ok(await markNotificationsRead(admin.userId, { companyId }, tx));
      assert.equal(await unreadNotifications(admin.userId, companyId, tx), 0);
      await assert.rejects(
        tx.transaction(async (savepoint) => {
          await savepoint.delete(ledger).where(eq(ledger.id, entries[0].id));
        }),
      );
      throw rollback;
    })
    .catch((error: unknown) => {
      if (error !== rollback) throw error;
    });

  const [result] = await db().execute<{ n: string }>(sql`
    select count(*) n from auth.users where id=${admin.userId}
  `);
  assert.equal(Number(result.n), 0);
  console.log('Supabase workflows, isolation, ledger, and rollback passed.');
}

verify()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    const cause = (error as { cause?: Error }).cause;
    console.error(cause?.message ?? (error as Error).message);
    process.exit(1);
  });
