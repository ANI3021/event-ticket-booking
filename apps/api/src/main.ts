import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { apiPort } from './common/api-port.js';
import { configureApp } from './configure-app.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
await app.listen(apiPort());
