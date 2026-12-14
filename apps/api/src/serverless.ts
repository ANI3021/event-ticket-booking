import type { INestApplication } from '@nestjs/common';

/** Turns the API into a request handler for serverless hosts such as Vercel. */
export async function createHandler(app: INestApplication): Promise<never> {
  throw new Error(`Not implemented for ${String(app)}`);
}
