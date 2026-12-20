import { profile, verifiedUser, workspaces } from '@/server/auth/access';

export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' };
  const identity = await verifiedUser();
  if (!identity) {
    return Response.json(
      { success: false, error: { code: 'UNAUTHENTICATED' } },
      { status: 401, headers },
    );
  }

  const account = await profile();
  if (account?.status === 'inactive') {
    return Response.json(
      { success: false, error: { code: 'ACCOUNT_INACTIVE' } },
      { status: 403, headers },
    );
  }

  return Response.json(
    {
      success: true,
      data: {
        id: identity.id,
        email: identity.email,
        fullName: account?.fullName ?? null,
        workspaces: account ? await workspaces(account.id) : [],
      },
    },
    { headers },
  );
}
