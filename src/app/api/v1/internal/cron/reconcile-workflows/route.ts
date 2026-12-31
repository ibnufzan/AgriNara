import { invalidateOperationalCache } from '@/server/read-cache';
import {
  runReconcileWorkflows,
  verifyCronRequest,
} from '@/server/services/cron';

export const maxDuration = 60;

export async function GET(request: Request) {
  const denied = verifyCronRequest(request);
  if (denied) return denied;

  const data = await runReconcileWorkflows();
  invalidateOperationalCache();
  return Response.json(
    { success: true, data },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
