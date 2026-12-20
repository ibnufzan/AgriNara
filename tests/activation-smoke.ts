import assert from 'node:assert/strict';
import { loadEnvConfig } from '@next/env';
import { eq, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  companies,
  companyFarmers,
  companyMembers,
  farmers,
  users,
} from '@/db/schema/identity';
import { invitations } from '@/db/schema/operations';
import type { ActivationProvider } from '@/server/auth/activation-delivery';
import {
  finishActivation,
  issueActivation,
} from '@/server/services/activation';
import { ContractError } from '@/server/services/contracts';
import { changePartner } from '@/server/services/partners';

loadEnvConfig(process.cwd());

async function verify() {
  const rollback = Symbol('rollback');
  const id = () => crypto.randomUUID();
  const userId = id();
  const companyId = id();
  const otherCompanyId = id();
  const accountEmail = id() + '@example.invalid';
  const officerEmail = id() + '@example.invalid';

  await db()
    .transaction(async (tx) => {
      const mail: string[] = [];
      const updated: string[] = [];
      const provider: ActivationProvider = {
        async createAccount(email) {
          const accountId = id();
          await tx.execute(
            sql`insert into auth.users(id,email) values (${accountId},${email})`,
          );
          return accountId;
        },
        async setFirstPassword(accountId) {
          updated.push(accountId);
        },
        async sendEmail(_email, token) {
          mail.push(token);
          return true;
        },
      };

      await tx.execute(sql`insert into auth.users(id) values (${userId})`);
      await tx
        .insert(users)
        .values({
          id: userId,
          email: id() + '@example.invalid',
          fullName: 'Admin Uji',
        });
      await tx.insert(companies).values(
        [companyId, otherCompanyId].map((company) => ({
          id: company,
          name: 'Uji aktivasi',
          industry: 'Pangan',
          email: id() + '@example.invalid',
          address: 'Simulasi',
        })),
      );
      await tx.insert(companyMembers).values(
        [companyId, otherCompanyId].map((company) => ({
          companyId: company,
          userId,
            role: 'COMPANY_ADMIN' as const,
        })),
      );
      const admin = { companyId, userId };
      const foreign = { companyId: otherCompanyId, userId };
      const create = {
        role: 'FARMER',
        email: accountEmail,
        fullName: 'Petani Uji',
        address: 'Simulasi',
      };
      const initial = await issueActivation(admin, create, provider, tx);
      assert.equal(initial.sent, true);
      const oldToken = mail[0];

      const [account] = await tx
        .select()
        .from(users)
        .where(eq(users.email, accountEmail));
      assert.equal(account.status, 'inactive');
      assert.equal(account.activationPending, true);
      const [farmer] = await tx
        .select()
        .from(farmers)
        .where(eq(farmers.userId, account.id));
      const [partner] = await tx
        .select()
        .from(companyFarmers)
        .where(eq(companyFarmers.farmerId, farmer.id));
      assert.equal(partner.partnershipStatus, 'pending');
      await assert.rejects(
        changePartner(
          admin,
          'farmer-status',
          {
            farmerId: farmer.id,
            status: 'active',
          },
          tx,
        ),
        ContractError,
      );

      const officerInvite = await issueActivation(
        admin,
        {
          role: 'FIELD_OFFICER',
          email: officerEmail,
          fullName: 'Petugas Uji',
        },
        provider,
        tx,
      );
      const officerToken = mail[1];
      const [officer] = await tx
        .select()
        .from(users)
        .where(eq(users.email, officerEmail));
      const [member] = await tx
        .select()
        .from(companyMembers)
        .where(eq(companyMembers.userId, officer.id));
      assert.equal(member.status, 'inactive');
      await changePartner(
        admin,
        'assign',
        { farmerId: farmer.id, officerId: member.id },
        tx,
      );
      await assert.rejects(
        changePartner(
          admin,
          'officer',
          {
            memberId: member.id,
            status: 'active',
            limit: '0',
          },
          tx,
        ),
        ContractError,
      );

      await assert.rejects(
        issueActivation(foreign, { resendId: initial.id }, provider, tx),
        ContractError,
      );
      await assert.rejects(
        issueActivation(admin, { resendId: initial.id }, provider, tx),
        ContractError,
      );
      await tx
        .update(invitations)
        .set({ createdAt: new Date(Date.now() - 120000) })
        .where(eq(invitations.id, initial.id));
      await issueActivation(admin, { resendId: initial.id }, provider, tx);
      const password = 'fixture-only-password';
      await assert.rejects(
        finishActivation({ token: oldToken, password }, null, provider, tx),
        ContractError,
      );
      const current = mail[2];
      const first = await finishActivation(
        { token: current, password },
        null,
        provider,
        tx,
      );
      assert.equal(first.first, true);
      assert.equal(first.email, accountEmail);
      assert.deepEqual(updated, [account.id]);
      await assert.rejects(
        finishActivation({ token: current, password }, null, provider, tx),
        ContractError,
      );

      await issueActivation(foreign, create, provider, tx);
      const transfer = mail[3];
      await assert.rejects(
        finishActivation(
          { token: transfer, password },
          {
            id: userId,
            email: accountEmail,
          },
          provider,
          tx,
        ),
        ContractError,
      );
      await finishActivation(
        { token: transfer },
        { id: account.id, email: accountEmail },
        provider,
        tx,
      );
      assert.deepEqual(updated, [account.id]);

      await tx
        .update(invitations)
        .set({ expiresAt: new Date(0) })
        .where(eq(invitations.id, officerInvite.id));
      await assert.rejects(
        finishActivation({ token: officerToken, password }, null, provider, tx),
        ContractError,
      );
      await tx
        .update(invitations)
        .set({ createdAt: new Date(Date.now() - 120000) })
        .where(eq(invitations.id, officerInvite.id));
      await issueActivation(
        admin,
        { resendId: officerInvite.id },
        provider,
        tx,
      );
      await finishActivation({ token: mail[4], password }, null, provider, tx);
      const [activeMember] = await tx
        .select()
        .from(companyMembers)
        .where(eq(companyMembers.id, member.id));
      assert.equal(activeMember.status, 'active');
      assert.deepEqual(updated, [account.id, officer.id]);
      throw rollback;
    })
    .catch((error: unknown) => {
      if (error !== rollback) throw error;
    });
  assert.equal(
    (await db().select().from(users).where(eq(users.id, userId))).length,
    0,
  );
  console.log(
    'Activation, resend, expiry, workspace consent and rollback passed.',
  );
}

verify()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(
      (error as { cause?: Error }).cause?.message ?? (error as Error).message,
    );
    process.exit(1);
  });
