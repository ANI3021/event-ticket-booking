import { Module } from '@nestjs/common';
import { ClockModule } from './common/clock.js';
import { DatabaseModule } from './database/database.module.js';

@Module({ imports: [DatabaseModule, ClockModule] })
export class AppModule {}
