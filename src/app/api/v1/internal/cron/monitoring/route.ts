import { invalidateOperationalCache } from '@/server/read-cache';
import {
  runScheduledMonitoring,
  verifyCronRequest,
} from '@/server/services/cron';

export async function GET(request: Request) {
  const denied = verifyCronRequest(request);
  if (denied) return denied;

  const data = await runScheduledMonitoring();
  invalidateOperationalCache();
  return Response.json(
    { success: true, data },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
