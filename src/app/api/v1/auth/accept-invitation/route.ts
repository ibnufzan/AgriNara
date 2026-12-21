import { z } from 'zod';
import { resolveWorkspaceDestination, verifiedUser } from '@/server/auth/access';
import { activationProvider } from '@/server/auth/activation-delivery';
import { authClient } from '@/server/auth/client';
import { body } from '@/server/auth/contract-api';
import { finishActivation, tokenDetails } from '@/server/services/activation';
import { acceptInvitation } from '@/server/services/partners';
import { ContractError } from '@/server/services/contracts';
import { invalidateReadCache } from '@/server/read-cache';

const headers = { 'Cache-Control': 'private, no-store' };

export async function POST(request: Request) {
  try {
    const input = await body(request);
    const token = z
      .string()
      .regex(/^[a-zA-Z0-9_-]{43}$/)
      .parse(input.token);
    const [identity, invite] = await Promise.all([
      verifiedUser(),
      tokenDetails(token),
    ]);
    const actor = identity?.email
      ? { id: identity.id, email: identity.email }
      : null;
    if (!invite) throw new ContractError('Tautan aktivasi tidak berlaku.', 410);

    if (invite.managed) {
      const result = await finishActivation(input, actor, activationProvider());
      invalidateReadCache();
      if (result.first) {
        const client = await authClient();
        const login = await client?.auth.signInWithPassword({
          email: result.email,
          password: z.string().parse(input.password),
        });
        const destination =
          login && !login.error && login.data.user
            ? await resolveWorkspaceDestination(login.data.user.id)
            : '/login';
        return Response.json(
          {
            success: true,
            data: { destination },
          },
          { headers },
        );
      }
    } else {
      if (!actor) throw new ContractError('Masuk dengan email undangan.', 401);
      await acceptInvitation(actor, input);
      invalidateReadCache();
    }
    const destination = actor
      ? await resolveWorkspaceDestination(actor.id)
      : '/workspace';
    return Response.json(
      { success: true, data: { destination } },
      { headers },
    );
  } catch (error) {
    const status =
      error instanceof ContractError
        ? error.status
        : error instanceof z.ZodError
          ? 400
          : 500;
    return Response.json(
      {
        success: false,
        error: {
          message:
            error instanceof ContractError
              ? error.message
              : 'Aktivasi belum dapat diproses. Periksa isian dan coba lagi.',
        },
      },
      { status, headers },
    );
  }
}
