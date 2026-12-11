import { createTestApp, type TestApp } from './support/test-app.js';

describe('POST /api/auth/login', () => {
  let t: TestApp;
  const ada = { name: 'Ada', email: 'ada@example.com', password: 'correct-horse' };
  const login = (body: object) => t.http().post('/api/auth/login').send(body);

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    await t.http().post('/api/auth/register').send(ada).expect(201);
  });
  afterAll(() => t.close());

  it('returns a token and profile for the right password', async () => {
    const res = await login({ email: 'Ada@example.com', password: ada.password }).expect(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: ada.email, role: 'user' });
  });

  it.each([
    ['a wrong password', { email: ada.email, password: 'wrong-password' }],
    ['an unknown email', { email: 'ghost@example.com', password: ada.password }],
  ])('gives the same answer for %s', async (_case, body) => {
    const res = await login(body).expect(401);
    expect(res.body.message).toBe('Incorrect email or password');
  });

  it('rejects an incomplete form', () => login({ email: ada.email }).expect(400));
});
