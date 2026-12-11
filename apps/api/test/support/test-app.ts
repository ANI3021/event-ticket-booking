import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { eq, sql } from 'drizzle-orm';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { Clock } from '../../src/common/clock.js';
import { configureApp } from '../../src/configure-app.js';
import { CONNECTION } from '../../src/database/database.module.js';
import { connectEmbedded, connectToServer, type Database } from '../../src/database/database.js';
import { users } from '../../src/database/schema.js';

export const NOW = new Date('2030-01-01T10:00:00.000Z');

export class FakeClock extends Clock {
  private current = NOW;

  override now() {
    return this.current;
  }

  set(iso: string) {
    this.current = new Date(iso);
  }

  reset() {
    this.current = NOW;
  }
}

export interface TestApp {
  app: INestApplication;
  db: Database;
  clock: FakeClock;
  http: () => ReturnType<typeof request>;
  reset: () => Promise<void>;
  close: () => Promise<void>;
}

/** Boots the whole API against a throwaway Postgres; TEST_DATABASE_URL swaps in a real server. */
export async function createTestApp(): Promise<TestApp> {
  const url = process.env.TEST_DATABASE_URL;
  const connection = url ? await connectToServer(url) : await connectEmbedded();
  const clock = new FakeClock();

  const testingModule = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(CONNECTION)
    .useValue(connection)
    .overrideProvider(Clock)
    .useValue(clock)
    .compile();

  const app = testingModule.createNestApplication();
  configureApp(app);
  await app.init();

  return {
    app,
    db: connection.db,
    clock,
    http: () => request(app.getHttpServer()),
    reset: async () => {
      clock.reset();
      await connection.db.execute(sql`truncate users, events, bookings cascade`);
    },
    close: () => app.close(),
  };
}

/** Registers through the API and returns a ready-to-use Authorization header. */
export async function signInAs(t: TestApp, name: string, role: 'user' | 'admin' = 'user') {
  const credentials = { name, email: `${name.toLowerCase()}@example.com`, password: 'correct-horse' };
  await t.http().post('/api/auth/register').send(credentials).expect(201);
  if (role === 'admin') await t.db.update(users).set({ role }).where(eq(users.email, credentials.email));
  const { body } = await t.http().post('/api/auth/login').send(credentials).expect(200);
  return { Authorization: `Bearer ${body.token}` };
}

export const concert = {
  code: 'ROCK-1',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2030-02-01T18:00:00.000Z',
  price: 499.5,
  seatsAvailable: 100,
};
