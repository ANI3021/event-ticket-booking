import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { jwtSecret } from '../src/auth/jwt-secret.js';
import { Clock } from '../src/common/clock.js';
import { apiPort } from '../src/common/api-port.js';
import { connectEmbedded } from '../src/database/database.js';
import { users } from '../src/database/schema.js';
import { isUniqueViolation } from '../src/database/unique-violation.js';

describe('jwtSecret', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('uses the configured secret', () => {
    vi.stubEnv('JWT_SECRET', 'configured');
    expect(jwtSecret()).toBe('configured');
  });

  it('refuses to start in production without one', () => {
    vi.stubEnv('JWT_SECRET', '');
    vi.stubEnv('NODE_ENV', 'production');
    expect(jwtSecret).toThrow('JWT_SECRET must be set in production');
  });
});

describe('apiPort', () => {
  it('ignores a PORT meant for the web app during development', () => {
    expect(apiPort({ PORT: '5173' })).toBe(3000);
  });

  it('can be changed during development', () => {
    expect(apiPort({ API_PORT: '4000', PORT: '5173' })).toBe(4000);
  });

  it('uses the PORT given by the host in production', () => {
    expect(apiPort({ NODE_ENV: 'production', PORT: '10000' })).toBe(10000);
  });
});

describe('local database', () => {
  it('keeps its data after a restart', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'tickets-'));
    const first = await connectEmbedded(folder);
    await first.db.insert(users).values({ name: 'Ada', email: 'ada@example.com', passwordHash: 'x' });
    await first.close();

    const second = await connectEmbedded(folder);
    expect(await second.db.select().from(users)).toHaveLength(1);
    await second.close();
    rmSync(folder, { recursive: true, force: true, maxRetries: 3 });
  });
});

describe('isUniqueViolation', () => {
  it('ignores unrelated failures', () => {
    expect(isUniqueViolation(new Error('offline'))).toBe(false);
    expect(isUniqueViolation('offline')).toBe(false);
  });
});

describe('Clock', () => {
  it('tells the real time', () => {
    expect(Math.abs(new Clock().now().getTime() - Date.now())).toBeLessThan(1000);
  });
});
