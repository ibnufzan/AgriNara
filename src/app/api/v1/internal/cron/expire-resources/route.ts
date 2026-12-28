import { invalidateOperationalCache } from '@/server/read-cache';
import {
  runExpireResources,
  verifyCronRequest,
} from '@/server/services/cron';

export async function GET(request: Request) {
  const denied = verifyCronRequest(request);
  if (denied) return denied;

  const data = await runExpireResources();
  invalidateOperationalCache();
  return Response.json(
    { success: true, data },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
