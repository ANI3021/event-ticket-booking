import { concert, createTestApp, signInAs, type TestApp } from './support/test-app.js';

describe('Finding events', () => {
  let t: TestApp;
  let user: Record<string, string>;

  beforeAll(async () => void (t = await createTestApp()));
  beforeEach(async () => {
    await t.reset();
    const admin = await signInAs(t, 'Admin', 'admin');
    user = await signInAs(t, 'Ada');
    const catalogue = [
      { ...concert, code: 'LATE', name: 'Jazz Evening', venue: 'Blue Club', startsAt: '2030-03-10T20:00:00.000Z', price: 100 },
      { ...concert, code: 'SOON', name: 'Rock Night', venue: 'City Arena', startsAt: '2030-01-05T20:00:00.000Z', price: 500 },
      { ...concert, code: 'CONF', name: '100% Tech_Conf', venue: 'Expo Hall', category: 'conference', startsAt: '2030-02-01T09:00:00.000Z', price: 900 },
    ];
    for (const event of catalogue) await t.http().post('/api/events').set(admin).send(event).expect(201);
  });
  afterAll(() => t.close());

  const codes = (body: { code: string }[]) => body.map(({ code }) => code);

  describe('GET /api/events', () => {
    it('lists upcoming events, soonest first', async () => {
      const res = await t.http().get('/api/events').set(user).expect(200);
      expect(codes(res.body)).toEqual(['SOON', 'CONF', 'LATE']);
    });

    it('leaves out events that have started', async () => {
      t.clock.set('2030-01-05T20:00:00.000Z');
      const res = await t.http().get('/api/events').set(user).expect(200);
      expect(codes(res.body)).toEqual(['CONF', 'LATE']);
    });

    it('needs a login', () => t.http().get('/api/events').expect(401));
  });

  describe('GET /api/events/search', () => {
    const search = (query: object) => t.http().get('/api/events/search').query(query).set(user);

    it.each([
      ['part of a name, ignoring case', { name: 'rock' }, ['SOON']],
      ['part of a venue', { venue: 'club' }, ['LATE']],
      ['category', { category: 'conference' }, ['CONF']],
      ['start of a date range', { dateFrom: '2030-02-01' }, ['CONF', 'LATE']],
      ['end of a date range, including that whole day', { dateTo: '2030-02-01' }, ['SOON', 'CONF']],
      ['exact times', { dateFrom: '2030-01-05T20:00:00Z', dateTo: '2030-01-05T20:00:00Z' }, ['SOON']],
      ['price range, including both ends', { minPrice: 100, maxPrice: 500 }, ['SOON', 'LATE']],
      ['several filters together', { category: 'concert', maxPrice: 200 }, ['LATE']],
      ['nothing that matches', { name: 'opera' }, []],
      ['no filters', {}, ['SOON', 'CONF', 'LATE']],
      ['empty filters', { name: '', minPrice: '', dateFrom: '' }, ['SOON', 'CONF', 'LATE']],
      ['a literal percent sign', { name: '%' }, ['CONF']],
      ['a literal underscore', { name: '_' }, ['CONF']],
    ])('finds by %s', async (_case, query, expected) => {
      const res = await search(query).expect(200);
      expect(codes(res.body)).toEqual(expected);
    });

    it.each([
      ['unknown category', { category: 'circus' }],
      ['bad date', { dateFrom: 'soon' }],
      ['bad price', { minPrice: 'cheap' }],
      ['reversed prices', { minPrice: 10, maxPrice: 5 }],
      ['reversed dates', { dateFrom: '2030-03-01', dateTo: '2030-02-01' }],
    ])('rejects %s', async (_case, query) => {
      await search(query).expect(400);
    });

    it('needs a login', () => t.http().get('/api/events/search').expect(401));
  });
});
