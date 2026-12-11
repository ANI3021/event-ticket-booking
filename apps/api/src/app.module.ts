import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ClockModule } from './common/clock.js';
import { DatabaseModule } from './database/database.module.js';

@Module({ imports: [DatabaseModule, ClockModule, AuthModule] })
export class AppModule {}
