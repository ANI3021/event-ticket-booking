import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, getTableColumns, gt, gte, ilike, isNull, lte, sql } from 'drizzle-orm';
import { DATABASE } from '../database/database.module.js';
import type { Database } from '../database/database.js';
import { bookings, events } from '../database/schema.js';
import type { CreateEventInput, EventFilters, UpdateEventInput } from './events.schemas.js';

const { deletedAt: _internal, ...publicColumns } = getTableColumns(events);

/** Matches text anywhere, treating % and _ as ordinary characters. */
const contains = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;

export type Event = Omit<typeof events.$inferSelect, 'deletedAt'>;

/** Matches one event that has not been deleted. */
const activeEvent = (id: string) => and(eq(events.id, id), isNull(events.deletedAt));

export type DeleteOutcome = 'deleted' | 'not-found' | 'has-bookings';

@Injectable()
export class EventsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(event: CreateEventInput): Promise<Event> {
    const [created] = await this.db.insert(events).values(event).returning(publicColumns);
    return created;
  }

  findUpcoming(now: Date, filters: EventFilters = {}): Promise<Event[]> {
    const { name, venue, category, dateFrom, dateTo, minPrice, maxPrice } = filters;
    return this.db
      .select(publicColumns)
      .from(events)
      .where(
        and(
          isNull(events.deletedAt),
          gt(events.startsAt, now),
          name ? ilike(events.name, contains(name)) : undefined,
          venue ? ilike(events.venue, contains(venue)) : undefined,
          category ? eq(events.category, category) : undefined,
          dateFrom ? gte(events.startsAt, dateFrom) : undefined,
          dateTo ? lte(events.startsAt, dateTo) : undefined,
          minPrice === undefined ? undefined : gte(events.price, minPrice),
          maxPrice === undefined ? undefined : lte(events.price, maxPrice),
        ),
      )
      .orderBy(asc(events.startsAt), asc(events.name));
  }

  async update(id: string, changes: UpdateEventInput): Promise<Event | undefined> {
    const [updated] = await this.db.update(events).set(changes).where(activeEvent(id)).returning(publicColumns);
    return updated;
  }

  async addSeats(id: string, seats: number): Promise<Event | undefined> {
    const [updated] = await this.db
      .update(events)
      .set({ seatsAvailable: sql`${events.seatsAvailable} + ${seats}` })
      .where(activeEvent(id))
      .returning(publicColumns);
    return updated;
  }

  /** Hides the event, unless someone holds a ticket for an upcoming one. */
  delete(id: string, now: Date): Promise<DeleteOutcome> {
    return this.db.transaction(async (tx) => {
      // Locking the row makes simultaneous bookings wait, so none can slip in after the check.
      const [event] = await tx.select().from(events).where(activeEvent(id)).for('update');
      if (!event) return 'not-found';

      if (event.startsAt > now) {
        const confirmed = and(eq(bookings.eventId, id), eq(bookings.status, 'confirmed'));
        const [booking] = await tx.select({ id: bookings.id }).from(bookings).where(confirmed).limit(1);
        if (booking) return 'has-bookings';
      }

      await tx.update(events).set({ deletedAt: now }).where(eq(events.id, id));
      return 'deleted';
    });
  }

  async findById(id: string): Promise<Event | undefined> {
    const [found] = await this.db.select(publicColumns).from(events).where(activeEvent(id));
    return found;
  }
}
