import type { RequestListener } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './configure-app.js';

/** Turns the API into a request handler for serverless hosts such as Vercel, which open the port themselves. */
export async function createHandler(app?: INestApplication): Promise<RequestListener> {
  app ??= await NestFactory.create(AppModule, { logger: ['error', 'warn'] });
  configureApp(app);
  await app.init();
  return app.getHttpAdapter().getInstance();
}
