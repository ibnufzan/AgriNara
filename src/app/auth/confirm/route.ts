import { NextResponse, type NextRequest } from 'next/server';
import { resolveWorkspaceDestination } from '@/server/auth/access';
import { authClient } from '@/server/auth/client';
import { appUrl } from '@/server/auth/config';
import { provisionAccountFromMetadata } from '@/server/auth/provision';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const token = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const next = request.nextUrl.searchParams.get('next');
  const client = await authClient();

  if (client && code) {
    const { data, error } = await client.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      if (next === '/reset-password') {
        return NextResponse.redirect(appUrl('/reset-password'));
      }
      await provisionAccountFromMetadata(data.user);
      const target = await resolveWorkspaceDestination(data.user.id);
      return NextResponse.redirect(appUrl(target));
    }
  }

  if (client && token && (type === 'email' || type === 'recovery')) {
    const { data, error } = await client.auth.verifyOtp({
      token_hash: token,
      type,
    });
    if (!error) {
      if (type !== 'recovery' && data.user) {
        await provisionAccountFromMetadata(data.user);
      }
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
