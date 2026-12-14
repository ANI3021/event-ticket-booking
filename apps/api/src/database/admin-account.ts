import type { Database } from './database.js';

export function adminPassword(_env: NodeJS.ProcessEnv): string {
  throw new Error('Not implemented');
}

export async function ensureAdmin(_db: Database, _email: string, _password: string): Promise<void> {
  throw new Error('Not implemented');
}
