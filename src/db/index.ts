import 'server-only';

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

function connect(url: string) {
  return drizzle(postgres(url, { prepare: false, max: 3 }));
}

let database: ReturnType<typeof connect> | undefined;

export function db() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing');
  return (database ??= connect(url));
}
