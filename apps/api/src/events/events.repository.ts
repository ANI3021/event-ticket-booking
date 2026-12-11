import { Inject, Injectable } from '@nestjs/common';
import { and, asc, eq, getTableColumns, gt, gte, ilike, isNull, lte } from 'drizzle-orm';
import { DATABASE } from '../database/database.module.js';
import type { Database } from '../database/database.js';
import { events } from '../database/schema.js';
import type { CreateEventInput, EventFilters } from './events.schemas.js';

const { deletedAt: _internal, ...publicColumns } = getTableColumns(events);

/** Matches text anywhere, treating % and _ as ordinary characters. */
const contains = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;

export type Event = Omit<typeof events.$inferSelect, 'deletedAt'>;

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
}
