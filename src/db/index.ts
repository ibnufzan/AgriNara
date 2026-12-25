import 'server-only';

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

function connect(url: string) {
  return drizzle(
    postgres(url, {
      prepare: false,
      max: 10,
      idle_timeout: 180,
      connect_timeout: 10,
    }),
  );
}

type Database = ReturnType<typeof connect>;

const globalForDb = globalThis as typeof globalThis & {
  __agrinaraDb?: Database;
};

export function db(): Database {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing');
  return (globalForDb.__agrinaraDb ??= connect(url));
}
