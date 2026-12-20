import { verifiedUser } from '@/server/auth/access';
import { body } from '@/server/auth/contract-api';
import { acceptInvitation } from '@/server/services/partners';
import { ContractError } from '@/server/services/contracts';

export async function POST(request: Request) {
  try {
    const identity = await verifiedUser();
    if (!identity?.email)
      throw new ContractError('Masuk dengan email undangan.', 401);
    await acceptInvitation(
      { id: identity.id, email: identity.email },
      await body(request),
    );
    return Response.json({ success: true, data: {} });
  } catch (error) {
    const status = error instanceof ContractError ? error.status : 400;
    return Response.json(
      {
        success: false,
        error: {
          message:
            error instanceof ContractError
              ? error.message
              : 'Periksa data undangan.',
        },
      },
      { status },
    );
  }
}
