import { verifiedUser } from '@/server/auth/access';
import { tokenDetails } from '@/server/services/activation';
import { InvitationPanel } from '../recovery-panels';

export const metadata = { title: 'Aktivasi akun', referrer: 'same-origin' };

export default async function InvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const rawToken = typeof token === 'string' ? token : '';
  const invite = rawToken ? await tokenDetails(rawToken) : null;
  const identity = invite?.pending ? null : await verifiedUser();
  const canAccept = Boolean(
    invite &&
      (invite.pending || identity?.email?.toLowerCase() === invite.email),
  );

  return (
    <InvitationPanel token={rawToken} invite={invite} canAccept={canAccept} />
  );
}
