import { users } from '../src/database/schema.js';
import { createTestApp, type TestApp } from './support/test-app.js';

describe('POST /api/auth/register', () => {
  let t: TestApp;
  const ada = { name: 'Ada', email: 'ada@example.com', password: 'correct-horse' };
  const register = (body: object) => t.http().post('/api/auth/register').send(body);

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(() => t.reset());
  afterAll(() => t.close());

  it('creates the account and returns a token with the public profile', async () => {
    const res = await register(ada).expect(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(String), name: 'Ada', email: 'ada@example.com', role: 'user' });
  });

  it('never stores the plain password', async () => {
    await register(ada).expect(201);
    const [saved] = await t.db.select().from(users);
    expect(saved.passwordHash).toMatch(/^\$argon2/);
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    await register(ada).expect(201);
    const res = await register({ ...ada, email: 'ADA@example.com' }).expect(409);
    expect(res.body.message).toBe('This email is already registered');
  });

  it('ignores an attempt to register as an admin', async () => {
    const res = await register({ ...ada, role: 'admin' }).expect(201);
    expect(res.body.user.role).toBe('user');
  });

  it.each([
    ['missing name', { name: ' ' }],
    ['invalid email', { email: 'nope' }],
    ['short password', { password: 'short' }],
  ])('rejects %s', async (_case, override) => {
    const res = await register({ ...ada, ...override }).expect(400);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.errors).toHaveLength(1);
  });
});
