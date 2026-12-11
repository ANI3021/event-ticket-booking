import { concert, createTestApp, NOW, signInAs, type TestApp } from './support/test-app.js';

describe('POST /api/events', () => {
  let t: TestApp;
  let admin: Record<string, string>;
  const create = (body: object, auth: Record<string, string> = admin) => t.http().post('/api/events').set(auth).send(body);

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    admin = await signInAs(t, 'Admin', 'admin');
  });
  afterAll(() => t.close());

  it('lets an admin add an event', async () => {
    const res = await create(concert).expect(201);
    expect(res.body).toEqual({ id: expect.any(String), ...concert });
  });

  it('refuses a visitor without a token', () => create(concert, {}).expect(401));

  it('refuses a forged token', () => create(concert, { Authorization: 'Bearer fake' }).expect(401));

  it('refuses a normal user', async () => {
    const res = await create(concert, await signInAs(t, 'Ada')).expect(403);
    expect(res.body.message).toBe('Only admins can do this');
  });

  it('refuses an event code that already exists, ignoring case', async () => {
    await create(concert).expect(201);
    const res = await create({ ...concert, code: 'rock-1' }).expect(409);
    expect(res.body.message).toBe('Event code ROCK-1 is already in use');
  });

  it.each([
    ['blank name', { name: '  ' }],
    ['missing code', { code: undefined }],
    ['blank venue', { venue: '' }],
    ['unknown category', { category: 'circus' }],
    ['invalid date', { startsAt: 'tomorrow' }],
    ['negative price', { price: -1 }],
    ['price with fractions of a cent', { price: 1.999 }],
    ['fractional seats', { seatsAvailable: 1.5 }],
    ['negative seats', { seatsAvailable: -1 }],
    ['seats beyond the database limit', { seatsAvailable: 3_000_000_000 }],
  ])('rejects %s', async (_case, override) => {
    const res = await create({ ...concert, ...override }).expect(400);
    expect(res.body.errors[0].field).toBe(Object.keys(override)[0]);
  });

  it('refuses a start time that is not in the future', async () => {
    const res = await create({ ...concert, startsAt: NOW.toISOString() }).expect(400);
    expect(res.body.message).toBe('The event must start in the future');
  });
});
