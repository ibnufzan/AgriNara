import { z } from 'zod';
import { body } from '@/server/auth/contract-api';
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
    const data = await signUpPublic(role.data, await body(request));
    return Response.json({ success: true, data }, { status: 202 });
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
