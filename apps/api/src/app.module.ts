import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { ClockModule } from './common/clock.js';
import { DatabaseModule } from './database/database.module.js';
import { EventsModule } from './events/events.module.js';

@Module({ imports: [DatabaseModule, ClockModule, AuthModule, EventsModule, BookingsModule] })
export class AppModule {}
