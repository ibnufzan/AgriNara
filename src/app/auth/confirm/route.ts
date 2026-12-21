import { NextResponse, type NextRequest } from 'next/server';
import { resolveWorkspaceDestination } from '@/server/auth/access';
import { authClient } from '@/server/auth/client';
import { appUrl } from '@/server/auth/config';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const client = await authClient();

  if (client && token && (type === 'email' || type === 'recovery')) {
    const { data, error } = await client.auth.verifyOtp({
      token_hash: token,
      type,
    });
    if (!error) {
      const target =
        type === 'recovery'
          ? '/reset-password'
          : data.user
            ? await resolveWorkspaceDestination(data.user.id)
            : '/workspace';
      return NextResponse.redirect(appUrl(target));
    }
  }

  return NextResponse.redirect(appUrl('/login?notice=invalid_link'));
}
