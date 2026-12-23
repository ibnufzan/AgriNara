import { z } from 'zod';
import { body } from '@/server/auth/contract-api';
import { provisionAccountFromMetadata } from '@/server/auth/provision';
import { signUpPublic } from '@/server/auth/signup';
import { ContractError } from '@/server/services/contracts';

export async function POST(
  request: Request,
  {
    params,
  }: {
    params: Promise<{ kind: string }>;
  },
) {
  const role = z.enum(['company', 'supplier']).safeParse((await params).kind);
  if (!role.success) return Response.json({ success: false }, { status: 404 });

  try {
    const result = await signUpPublic(role.data, await body(request));
    if (result.verified && result.user) {
      await provisionAccountFromMetadata(result.user);
    }
    return Response.json(
      { success: true, data: { verified: result.verified } },
      { status: 202 },
    );
  } catch (error) {
    return Response.json(
      {
        success: false,
        error: {
          message:
            error instanceof ContractError
              ? error.message
              : 'Periksa isian pendaftaran.',
        },
      },
      { status: error instanceof ContractError ? error.status : 400 },
    );
  }
}
