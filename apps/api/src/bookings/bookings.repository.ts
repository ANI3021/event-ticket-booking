import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, gt, gte, isNull, sql } from 'drizzle-orm';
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

type BookingDetails = Pick<typeof bookings.$inferSelect, keyof typeof bookingColumns>;
type EventDetails = Pick<typeof events.$inferSelect, keyof typeof eventColumns>;
export type Booking = BookingDetails & { event: EventDetails };
export type OwnedBooking = Booking & { userId: string };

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

  findByUser(userId: string): Promise<Booking[]> {
    return this.db
      .select({ ...bookingColumns, event: eventColumns })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.userId, userId))
      .orderBy(desc(bookings.bookedAt));
  }

  async findById(id: string): Promise<OwnedBooking | undefined> {
    const [found] = await this.db
      .select({ ...bookingColumns, userId: bookings.userId, event: eventColumns })
      .from(bookings)
      .innerJoin(events, eq(bookings.eventId, events.id))
      .where(eq(bookings.id, id));
    return found;
  }

  /** Cancels a confirmed booking and returns its seats together. False if it was already cancelled. */
  cancel(id: string): Promise<boolean> {
    return this.db.transaction(async (tx) => {
      const [cancelled] = await tx
        .update(bookings)
        .set({ status: 'cancelled' })
        .where(and(eq(bookings.id, id), eq(bookings.status, 'confirmed')))
        .returning({ eventId: bookings.eventId, tickets: bookings.tickets });
      if (!cancelled) return false;

      await tx
        .update(events)
        .set({ seatsAvailable: sql`${events.seatsAvailable} + ${cancelled.tickets}` })
        .where(eq(events.id, cancelled.eventId));
      return true;
    });
  }
}
