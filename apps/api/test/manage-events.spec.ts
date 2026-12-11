import { bookings, events, users } from '../src/database/schema.js';
import { concert, createTestApp, signInAs, type TestApp } from './support/test-app.js';

describe('Managing an event', () => {
  let t: TestApp;
  let admin: Record<string, string>;
  let user: Record<string, string>;
  let id: string;
  const unknownId = '00000000-0000-4000-8000-000000000000';

  const create = async (event: object) => (await t.http().post('/api/events').set(admin).send(event).expect(201)).body.id;
  const list = async () => (await t.http().get('/api/events').set(user).expect(200)).body;

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    admin = await signInAs(t, 'Admin', 'admin');
    user = await signInAs(t, 'Ada');
    id = await create(concert);
  });
  afterAll(() => t.close());

  describe('PUT /api/events/:id', () => {
    const update = (body: object, target = id, auth = admin) => t.http().put(`/api/events/${target}`).set(auth).send(body);

    it('changes the details', async () => {
      const changes = { ...concert, name: 'Rock Finale', price: 650 };
      const res = await update(changes).expect(200);
      expect(res.body).toEqual({ ...changes, id });
      expect((await list())[0].name).toBe('Rock Finale');
    });

    it('allows changing a single field', async () => {
      const res = await update({ venue: 'Open Air Park' }).expect(200);
      expect(res.body).toEqual({ ...concert, id, venue: 'Open Air Park' });
    });

    it('never changes the seats, which only move through bookings and add-seats', async () => {
      const res = await update({ name: 'New', seatsAvailable: 5 }).expect(200);
      expect(res.body.seatsAvailable).toBe(concert.seatsAvailable);
    });

    it('keeps its own code without a conflict', () => update({ code: concert.code }).expect(200));

    it('refuses a code used by another event', async () => {
      await create({ ...concert, code: 'OTHER' });
      const res = await update({ code: 'other' }).expect(409);
      expect(res.body.message).toBe('Event code OTHER is already in use');
    });

    it('refuses a start time in the past', () => update({ startsAt: '2029-01-01T00:00:00Z' }).expect(400));
    it('refuses an empty change', () => update({}).expect(400));
    it('refuses an invalid value', () => update({ price: -5 }).expect(400));
    it('refuses an invalid id', () => update({ name: 'X' }, 'abc').expect(400));
    it('reports an unknown event', () => update({ name: 'X' }, unknownId).expect(404));
    it('refuses a normal user', () => update({ name: 'X' }, id, user).expect(403));
  });

  describe('DELETE /api/events/:id', () => {
    const remove = (target = id, auth = admin) => t.http().delete(`/api/events/${target}`).set(auth);
    const bookDirectly = async (status: 'confirmed' | 'cancelled') => {
      const [owner] = await t.db.select().from(users);
      await t.db.insert(bookings).values({ userId: owner.id, eventId: id, tickets: 1, totalPrice: 1, bookedAt: t.clock.now(), status });
    };

    it('removes the event from the list', async () => {
      await remove().expect(204);
      expect(await list()).toEqual([]);
    });

    it('refuses while people hold tickets for it', async () => {
      await bookDirectly('confirmed');
      const res = await remove().expect(409);
      expect(res.body.message).toBe('This event has confirmed bookings and cannot be deleted');
      expect(await list()).toHaveLength(1);
    });

    it('keeps the history when every booking was cancelled', async () => {
      await bookDirectly('cancelled');
      await remove().expect(204);
      expect(await t.db.select().from(bookings)).toHaveLength(1);
      expect(await t.db.select().from(events)).toHaveLength(1);
    });

    it('allows deleting an event that is over, even with bookings', async () => {
      await bookDirectly('confirmed');
      t.clock.set('2030-02-02T00:00:00Z');
      await remove().expect(204);
    });

    it('cannot delete twice', async () => {
      await remove().expect(204);
      await remove().expect(404);
    });

    it('cannot update a deleted event', async () => {
      await remove().expect(204);
      await t.http().put(`/api/events/${id}`).set(admin).send({ name: 'X' }).expect(404);
    });

    it('reports an unknown event', () => remove(unknownId).expect(404));
    it('refuses a normal user', () => remove(id, user).expect(403));
  });

  describe('POST /api/events/:id/add-seats', () => {
    const addSeats = (body: object, target = id, auth = admin) => t.http().post(`/api/events/${target}/add-seats`).set(auth).send(body);

    it('adds to the seats available', async () => {
      const res = await addSeats({ seats: 50 }).expect(200);
      expect(res.body.seatsAvailable).toBe(150);
    });

    it.each([0, -5, 1.5, '50', null, undefined])('rejects %s seats and changes nothing', async (seats) => {
      await addSeats({ seats }).expect(400);
      expect((await list())[0].seatsAvailable).toBe(100);
    });

    it('reports an unknown event', () => addSeats({ seats: 5 }, unknownId).expect(404));
    it('refuses a normal user', () => addSeats({ seats: 5 }, id, user).expect(403));
  });
});
