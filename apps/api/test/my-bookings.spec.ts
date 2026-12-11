import { concert, createTestApp, signInAs, type TestApp } from './support/test-app.js';

describe('My bookings', () => {
  let t: TestApp;
  let ada: Record<string, string>;
  let bob: Record<string, string>;
  let eventId: string;
  const unknownId = '00000000-0000-4000-8000-000000000000';

  const book = async (auth = ada, tickets = 2) =>
    (await t.http().post(`/api/events/${eventId}/book`).set(auth).send({ tickets }).expect(201)).body.id as string;
  const mine = async (auth = ada) => (await t.http().get('/api/bookings/me').set(auth).expect(200)).body;
  const cancel = (id: string, auth = ada) => t.http().post(`/api/bookings/${id}/cancel`).set(auth);
  const seatsLeft = async () => (await t.http().get('/api/events').set(ada).expect(200)).body[0].seatsAvailable;

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    const admin = await signInAs(t, 'Admin', 'admin');
    ada = await signInAs(t, 'Ada');
    bob = await signInAs(t, 'Bob');
    eventId = (await t.http().post('/api/events').set(admin).send(concert).expect(201)).body.id;
  });
  afterAll(() => t.close());

  describe('GET /api/bookings/me', () => {
    it('is empty at first', async () => {
      expect(await mine()).toEqual([]);
    });

    it('lists only my bookings, newest first', async () => {
      const first = await book();
      t.clock.set('2030-01-02T00:00:00Z');
      const second = await book();
      await book(bob);
      expect((await mine()).map(({ id }: { id: string }) => id)).toEqual([second, first]);
    });

    it('shows everything needed to display a booking', async () => {
      await book();
      expect((await mine())[0]).toMatchObject({
        tickets: 2,
        totalPrice: 999,
        status: 'confirmed',
        event: { name: 'Rock Night', venue: 'City Arena', startsAt: concert.startsAt },
      });
    });

    it('needs a login', async () => {
      await t.http().get('/api/bookings/me').expect(401);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('marks the booking as cancelled and returns its seats', async () => {
      const id = await book();
      const res = await cancel(id).expect(200);
      expect(res.body).toMatchObject({ id, status: 'cancelled' });
      expect((await mine())[0].status).toBe('cancelled');
      expect(await seatsLeft()).toBe(100);
    });

    it('refuses to cancel twice and returns the seats only once', async () => {
      const id = await book();
      await cancel(id).expect(200);
      const res = await cancel(id).expect(409);
      expect(res.body.message).toBe('This booking is already cancelled');
      expect(await seatsLeft()).toBe(100);
    });

    it('cancels once even when requests arrive together', async () => {
      const id = await book();
      const results = await Promise.all([cancel(id), cancel(id), cancel(id)]);
      expect(results.map(({ status }) => status).sort()).toEqual([200, 409, 409]);
      expect(await seatsLeft()).toBe(100);
    });

    it("refuses to cancel someone else's booking", async () => {
      const id = await book(bob);
      const res = await cancel(id).expect(403);
      expect(res.body.message).toBe('You can only cancel your own bookings');
      expect(await seatsLeft()).toBe(98);
    });

    it('refuses from the moment the event starts', async () => {
      const id = await book();
      t.clock.set(concert.startsAt);
      const res = await cancel(id).expect(409);
      expect(res.body.message).toBe('This event has already started');
      expect((await mine())[0].status).toBe('confirmed');
    });

    it('reports an unknown booking', async () => {
      await cancel(unknownId).expect(404);
    });

    it('needs a login', async () => {
      await cancel(await book(), {}).expect(401);
    });
  });
});
