import { Inject, Injectable } from '@nestjs/common';
import { getTableColumns } from 'drizzle-orm';
import { DATABASE } from '../database/database.module.js';
import type { Database } from '../database/database.js';
import { events } from '../database/schema.js';
import type { CreateEventInput } from './events.schemas.js';

const { deletedAt: _internal, ...publicColumns } = getTableColumns(events);

export type Event = Omit<typeof events.$inferSelect, 'deletedAt'>;

@Injectable()
export class EventsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(event: CreateEventInput): Promise<Event> {
    const [created] = await this.db.insert(events).values(event).returning(publicColumns);
    return created;
  }
}
