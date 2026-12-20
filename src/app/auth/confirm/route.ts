import { NextResponse, type NextRequest } from 'next/server';
import { authClient } from '@/server/auth/client';
import { appUrl } from '@/server/auth/config';

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token_hash');
  const type = request.nextUrl.searchParams.get('type');
  const client = await authClient();

  if (client && token && (type === 'email' || type === 'recovery')) {
    const { error } = await client.auth.verifyOtp({ token_hash: token, type });
    if (!error) {
      return NextResponse.redirect(
        appUrl(type === 'recovery' ? '/reset-password' : '/workspace'),
      );
    }
  }

  return NextResponse.redirect(appUrl('/login?notice=invalid_link'));
}
