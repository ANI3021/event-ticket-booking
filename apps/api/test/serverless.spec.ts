import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { CONNECTION } from '../src/database/database.module.js';
import { connect, connectEmbedded } from '../src/database/database.js';
import { createHandler } from '../src/serverless.js';

describe('serverless handler', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CONNECTION)
      .useValue(await connectEmbedded())
      .compile();
    app = testingModule.createNestApplication();
  });

  afterAll(() => app.close());

  it('answers API requests without opening a port', async () => {
    const handler = await createHandler(app);
    const credentials = { name: 'Ada', email: 'ada@example.com', password: 'correct-horse' };

    await request(handler).post('/api/auth/register').send(credentials).expect(201);
    const { body } = await request(handler).post('/api/auth/login').send(credentials).expect(200);
    expect(body.token).toEqual(expect.any(String));
  });
});

describe('database on Vercel', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('refuses to run without a database server', async () => {
    vi.stubEnv('VERCEL', '1');
    await expect(connect('')).rejects.toThrow('DATABASE_URL must be set on Vercel');
  });
});
