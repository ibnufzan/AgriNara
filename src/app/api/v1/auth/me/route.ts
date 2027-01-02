import {
  profile,
  verifiedSessionUserId,
  verifiedUser,
  workspaces,
} from '@/server/auth/access';

export async function GET(request: Request) {
  const headers = { 'Cache-Control': 'private, no-store' };
  const optional =
    new URL(request.url).searchParams.get('optional') === '1';

  const userId = await verifiedSessionUserId();
  if (!userId) {
    if (optional) {
      return Response.json({ success: true, data: null }, { headers });
    }
    return Response.json(
      { success: false, error: { code: 'UNAUTHENTICATED' } },
      { status: 401, headers },
    );
  }

  const account = await profile();
  if (account?.status === 'inactive') {
    if (optional) {
      return Response.json({ success: true, data: null }, { headers });
    }
    return Response.json(
      { success: false, error: { code: 'ACCOUNT_INACTIVE' } },
      { status: 403, headers },
    );
  }

  const [identity, spaces] = await Promise.all([
    account?.email ? Promise.resolve(null) : verifiedUser(),
    account ? workspaces(account.id) : Promise.resolve([]),
  ]);

  const destination =
    !account
      ? '/onboarding'
      : account.status !== 'active'
        ? '/workspace'
        : spaces.length === 1
          ? spaces[0].href
          : '/workspace';

  return Response.json(
    {
      success: true,
      data: {
        id: userId,
        email: account?.email ?? identity?.email ?? null,
        fullName: account?.fullName ?? null,
        destination,
        workspaces: spaces,
      },
    },
    { headers },
  );
}
