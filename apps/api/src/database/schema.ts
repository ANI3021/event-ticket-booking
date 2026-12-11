import { sql } from 'drizzle-orm';
import { check, integer, numeric, pgEnum, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['user', 'admin']);
export const eventCategory = pgEnum('event_category', ['concert', 'conference', 'sports', 'theatre', 'other']);
export const bookingStatus = pgEnum('booking_status', ['confirmed', 'cancelled']);

const money = (name: string, precision = 12) => numeric(name, { precision, scale: 2, mode: 'number' });
const instant = (name: string) => timestamp(name, { withTimezone: true, mode: 'date' });

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  name: varchar({ length: 100 }).notNull(),
  email: varchar({ length: 254 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: userRole().notNull().default('user'),
});

export const events = pgTable(
  'events',
  {
    id: uuid().primaryKey().defaultRandom(),
    code: varchar({ length: 30 }).notNull().unique(),
    name: varchar({ length: 150 }).notNull(),
    venue: varchar({ length: 150 }).notNull(),
    category: eventCategory().notNull(),
    startsAt: instant('starts_at').notNull(),
    price: money('price').notNull(),
    seatsAvailable: integer('seats_available').notNull(),
    // Deleted events are hidden rather than removed so booking history survives.
    deletedAt: instant('deleted_at'),
  },
  (table) => [
    check('seats_not_negative', sql`${table.seatsAvailable} >= 0`),
    check('price_not_negative', sql`${table.price} >= 0`),
  ],
);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid('user_id').notNull().references(() => users.id),
    eventId: uuid('event_id').notNull().references(() => events.id),
    tickets: integer().notNull(),
    // Frozen at booking time, so later price changes never rewrite history.
    totalPrice: money('total_price', 18).notNull(),
    bookedAt: instant('booked_at').notNull(),
    status: bookingStatus().notNull().default('confirmed'),
  },
  (table) => [check('tickets_positive', sql`${table.tickets} >= 1`)],
);
