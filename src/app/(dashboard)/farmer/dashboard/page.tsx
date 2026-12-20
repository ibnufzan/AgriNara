import { requireFarmer } from '@/server/auth/route-access';

import { ContractList } from '@/features/contracts/list';
import { records } from '@/server/repositories/contracts';
export default async function Page() {
  const account = await requireFarmer();
  const scope = { role: 'farmer', userId: account.id } as const;
  const root = '/farmer/dashboard/contracts';
  return (
    <div className="standalone">
      <div className="title">
        <h1>Kontrak saya</h1>
      </div>
      <section className="panel">
        <ContractList rows={await records(scope)} root={root} />
      </section>
    </div>
  );
}
