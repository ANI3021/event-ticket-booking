import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';

/** Settings shared by the real server and the tests. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.use(helmet());
  app.enableCors({ origin: (process.env.WEB_ORIGIN ?? 'http://localhost:5173').split(',') });
  app.enableShutdownHooks();
}
