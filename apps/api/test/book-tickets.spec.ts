import { bookings } from '../src/database/schema.js';
import { concert, createTestApp, NOW, signInAs, type TestApp } from './support/test-app.js';

describe('POST /api/events/:id/book', () => {
  let t: TestApp;
  let admin: Record<string, string>;
  let user: Record<string, string>;
  let id: string;

  const book = (body: object, target = id, auth = user) => t.http().post(`/api/events/${target}/book`).set(auth).send(body);
  const seatsLeft = async () => (await t.http().get('/api/events').set(user).expect(200)).body[0].seatsAvailable;
  const createEvent = async (event: object) =>
    (await t.http().post('/api/events').set(admin).send(event).expect(201)).body.id;

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    admin = await signInAs(t, 'Admin', 'admin');
    user = await signInAs(t, 'Ada');
    id = await createEvent(concert);
  });
  afterAll(() => t.close());

  it('returns the booking with its total and event', async () => {
    const res = await book({ tickets: 2 }).expect(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      tickets: 2,
      totalPrice: 999,
      bookedAt: NOW.toISOString(),
      status: 'confirmed',
      event: { id, code: 'ROCK-1', name: 'Rock Night', venue: 'City Arena', category: 'concert', startsAt: concert.startsAt },
    });
  });

  it('takes the tickets from the seats available', async () => {
    await book({ tickets: 2 }).expect(201);
    expect(await seatsLeft()).toBe(98);
  });

  it('allows booking every last seat', async () => {
    await book({ tickets: 100 }).expect(201);
    expect(await seatsLeft()).toBe(0);
  });

  it.each([0, -1, 1.5, '2', null, undefined, 1e30])('rejects %s tickets and keeps the seats', async (tickets) => {
    const res = await book({ tickets }).expect(400);
    expect(res.body.errors[0].field).toBe('tickets');
    expect(await seatsLeft()).toBe(100);
  });

  it('rejects more tickets than seats and keeps the seats', async () => {
    const res = await book({ tickets: 101 }).expect(409);
    expect(res.body.message).toBe('Only 100 seats are left');
    expect(await seatsLeft()).toBe(100);
    expect(await t.db.select().from(bookings)).toEqual([]);
  });

  it('says when the event is sold out', async () => {
    await book({ tickets: 100 }).expect(201);
    const res = await book({ tickets: 1 }).expect(409);
    expect(res.body.message).toBe('This event is sold out');
  });

  it('rejects an event from the moment it starts', async () => {
    t.clock.set(concert.startsAt);
    const res = await book({ tickets: 1 }).expect(409);
    expect(res.body.message).toBe('This event has already started');
  });

  it('keeps the price paid when the event price changes later', async () => {
    await book({ tickets: 2 }).expect(201);
    await t.http().put(`/api/events/${id}`).set(admin).send({ price: 1 }).expect(200);
    const [saved] = await t.db.select().from(bookings);
    expect(saved.totalPrice).toBe(999);
  });

  it('calculates money exactly', async () => {
    const cheap = await createEvent({ ...concert, code: 'CHEAP', price: 0.1 });
    const res = await book({ tickets: 3 }, cheap).expect(201);
    expect(res.body.totalPrice).toBe(0.3);
  });

  it('never oversells when many people book at once', async () => {
    const small = await createEvent({ ...concert, code: 'SMALL', seatsAvailable: 5, startsAt: '2030-01-02T00:00:00.000Z' });
    const results = await Promise.all(Array.from({ length: 10 }, () => book({ tickets: 1 }, small)));
    const statuses = results.map(({ status }) => status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(5);
    expect(statuses.filter((status) => status === 409)).toHaveLength(5);
    expect(await seatsLeft()).toBe(0);
  });

  it('reports an unknown event', async () => {
    await book({ tickets: 1 }, '00000000-0000-4000-8000-000000000000').expect(404);
  });

  it('reports a deleted event', async () => {
    await t.http().delete(`/api/events/${id}`).set(admin).expect(204);
    await book({ tickets: 1 }).expect(404);
  });

  it('needs a login', async () => {
    await book({ tickets: 1 }, id, {}).expect(401);
  });
});
