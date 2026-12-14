import { hash } from '@node-rs/argon2';
import type { Database } from './database.js';
import { users } from './schema.js';

const LOCAL_PASSWORD = 'admin-password';

/** The admin password to seed. Deployed sites (Vercel builds are not NODE_ENV=production) must set their own. */
export function adminPassword(env: NodeJS.ProcessEnv): string {
  const deployed = env.NODE_ENV === 'production' || Boolean(env.VERCEL);
  if (!deployed) return env.ADMIN_PASSWORD || LOCAL_PASSWORD;
  if (!env.ADMIN_PASSWORD) throw new Error('ADMIN_PASSWORD must be set when deployed');
  if (env.ADMIN_PASSWORD === LOCAL_PASSWORD) {
    throw new Error(`ADMIN_PASSWORD cannot be "${LOCAL_PASSWORD}": it is public in the README`);
  }
  return env.ADMIN_PASSWORD;
}

/** Creates the admin, or resets its password and role, so changing ADMIN_PASSWORD takes effect on the next seed. */
export async function ensureAdmin(db: Database, email: string, password: string): Promise<void> {
  const passwordHash = await hash(password);
  await db
    .insert(users)
    .values({ name: 'Admin', email, passwordHash, role: 'admin' })
    .onConflictDoUpdate({ target: users.email, set: { passwordHash, role: 'admin' } });
}
