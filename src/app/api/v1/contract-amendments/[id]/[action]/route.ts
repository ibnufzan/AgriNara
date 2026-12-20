import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { amendments } from '@/db/schema/contracts';
import { api } from '@/server/auth/contract-api';
import { mutate, ContractError } from '@/server/services/contracts';
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  return api(request, async (scope) => {
    const { id, action } = await params;
    const operation = z.enum(['apply', 'accept', 'reject']).parse(action);
    const [change] = await db()
      .select({ contractId: amendments.contractId })
      .from(amendments)
      .where(eq(amendments.id, z.uuid().parse(id)));
    if (!change) throw new ContractError('Kontrak tidak ditemukan.', 404);
    return mutate(
      scope,
      operation === 'apply'
        ? 'apply'
        : operation === 'accept'
          ? 'accept-amendment'
          : 'reject-amendment',
      { amendmentId: id },
      change.contractId,
    );
  });
}
