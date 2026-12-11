import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gt, gte, isNull, sql } from 'drizzle-orm';
import { DATABASE } from '../database/database.module.js';
import type { Database } from '../database/database.js';
import { bookings, events } from '../database/schema.js';

const bookingColumns = {
  id: bookings.id,
  tickets: bookings.tickets,
  totalPrice: bookings.totalPrice,
  bookedAt: bookings.bookedAt,
  status: bookings.status,
};

const eventColumns = {
  id: events.id,
  code: events.code,
  name: events.name,
  venue: events.venue,
  category: events.category,
  startsAt: events.startsAt,
};

type Row<T extends Record<string, { _: { data: unknown } }>> = { [K in keyof T]: T[K]['_']['data'] };
export type Booking = Row<typeof bookingColumns> & { event: Row<typeof eventColumns> };

export interface BookingRequest {
  userId: string;
  eventId: string;
  tickets: number;
  now: Date;
}

@Injectable()
export class BookingsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  /** Takes the seats and records the booking together. Returns nothing if the event cannot be booked. */
  book({ userId, eventId, tickets, now }: BookingRequest): Promise<Booking | undefined> {
    return this.db.transaction(async (tx) => {
      // Check and decrement are one statement, so two people can never take the same last seat.
      const [event] = await tx
        .update(events)
        .set({ seatsAvailable: sql`${events.seatsAvailable} - ${tickets}` })
        .where(
          and(
            eq(events.id, eventId),
            isNull(events.deletedAt),
            gt(events.startsAt, now),
            gte(events.seatsAvailable, tickets),
          ),
        )
        .returning({ ...eventColumns, price: events.price });
      if (!event) return undefined;

      const { price, ...eventDetails } = event;
      const [booking] = await tx
        .insert(bookings)
        .values({ userId, eventId, tickets, totalPrice: price * tickets, bookedAt: now })
        .returning(bookingColumns);
      return { ...booking, event: eventDetails };
    });
  }
}
