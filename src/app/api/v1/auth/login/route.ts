import { z } from 'zod';
import { body } from '@/server/auth/contract-api';
import { signIn } from '@/server/auth/sign-in';
import { ContractError } from '@/server/services/contracts';

const headers = { 'Cache-Control': 'private, no-store' };

export async function POST(request: Request) {
  try {
    const destination = await signIn(await body(request));
    return Response.json(
      { success: true, data: { destination } },
      { headers },
    );
  } catch (error) {
    const requestId = crypto.randomUUID();
    const invalid = error instanceof z.ZodError || error instanceof SyntaxError;
    const status =
      error instanceof ContractError ? error.status : invalid ? 400 : 500;
    const message =
      error instanceof ContractError
        ? error.message
        : invalid
          ? 'Periksa email, kata sandi, dan format JSON.'
          : 'Permintaan masuk belum dapat diproses.';
    if (status === 500) console.error('Auth login failed', requestId);
    return Response.json(
      { success: false, error: { code: 'REQUEST_' + status, message }, requestId },
      { status, headers },
    );
  }
}
