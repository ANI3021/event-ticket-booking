import { verify } from '@node-rs/argon2';
import { eq } from 'drizzle-orm';
import { adminPassword, ensureAdmin } from '../src/database/admin-account.js';
import { connectEmbedded, type DatabaseConnection } from '../src/database/database.js';
import { users } from '../src/database/schema.js';

describe('ensureAdmin', () => {
  let connection: DatabaseConnection;

  beforeAll(async () => {
    connection = await connectEmbedded();
  });

  afterAll(() => connection.close());

  const storedHash = async (email: string) => {
    const [row] = await connection.db.select().from(users).where(eq(users.email, email));
    return row;
  };

  it('creates the admin', async () => {
    await ensureAdmin(connection.db, 'boss@example.com', 'first-password');

    const admin = await storedHash('boss@example.com');
    expect(admin.role).toBe('admin');
    expect(await verify(admin.passwordHash, 'first-password')).toBe(true);
  });

  it('changes the password of an admin that already exists', async () => {
    await ensureAdmin(connection.db, 'boss@example.com', 'second-password');

    const admin = await storedHash('boss@example.com');
    expect(await verify(admin.passwordHash, 'second-password')).toBe(true);
    expect(await verify(admin.passwordHash, 'first-password')).toBe(false);
  });
});

describe('adminPassword', () => {
  it('lets local development use the well-known password', () => {
    expect(adminPassword({})).toBe('admin-password');
  });

  it('uses the configured password', () => {
    expect(adminPassword({ VERCEL: '1', ADMIN_PASSWORD: 'a-real-secret' })).toBe('a-real-secret');
  });

  it('demands a password once deployed', () => {
    expect(() => adminPassword({ VERCEL: '1' })).toThrow('ADMIN_PASSWORD must be set');
    expect(() => adminPassword({ NODE_ENV: 'production' })).toThrow('ADMIN_PASSWORD must be set');
  });

  it('refuses the well-known password once deployed', () => {
    expect(() => adminPassword({ VERCEL: '1', ADMIN_PASSWORD: 'admin-password' })).toThrow('public');
  });
});
