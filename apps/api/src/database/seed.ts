import { hash } from '@node-rs/argon2';
import { connect } from './database.js';
import { events, users } from './schema.js';

// Adds an admin and sample events. Safe to run again: existing rows are kept.
// Stop the API first when using the local database, which only one process can open.
const DAY = 24 * 60 * 60 * 1000;
const inDays = (days: number, hourUtc: number) => {
  const date = new Date(Date.now() + days * DAY);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date;
};

const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
// A Vercel build is not NODE_ENV=production, but must never get the well-known local password.
const deployed = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
const password = process.env.ADMIN_PASSWORD || (deployed ? undefined : 'admin-password');
if (!password) throw new Error('ADMIN_PASSWORD must be set in production');

const { db, close } = await connect();

await db
  .insert(users)
  .values({ name: 'Admin', email, passwordHash: await hash(password), role: 'admin' })
  .onConflictDoNothing();

await db
  .insert(events)
  .values([
    { code: 'NEON-24', name: 'Neon Skyline Live', venue: 'Riverside Arena', category: 'concert', startsAt: inDays(9, 14), price: 1499, seatsAvailable: 420 },
    { code: 'REACT-X', name: 'Frontend Futures Summit', venue: 'Expo Hall 3', category: 'conference', startsAt: inDays(16, 4), price: 2999, seatsAvailable: 180 },
    { code: 'DERBY-1', name: 'City Derby Final', venue: 'National Stadium', category: 'sports', startsAt: inDays(5, 12), price: 799.5, seatsAvailable: 8 },
    { code: 'HAMLET', name: 'Hamlet, Reimagined', venue: 'Old Town Theatre', category: 'theatre', startsAt: inDays(21, 13), price: 950, seatsAvailable: 64 },
    { code: 'INDIE-7', name: 'Indie Garden Sessions', venue: 'Botanical Lawn', category: 'concert', startsAt: inDays(12, 11), price: 650, seatsAvailable: 0 },
    { code: 'LAUGH-2', name: 'Late Laughs', venue: 'The Basement', category: 'other', startsAt: inDays(3, 15), price: 399, seatsAvailable: 35 },
    { code: 'AI-CONF', name: 'Practical AI Day', venue: 'Innovation Hub', category: 'conference', startsAt: inDays(30, 4), price: 0, seatsAvailable: 250 },
    { code: 'RUN-10K', name: 'Harbour 10K Night Run', venue: 'Harbour Front', category: 'sports', startsAt: inDays(26, 13), price: 500, seatsAvailable: 900 },
  ])
  .onConflictDoNothing();

await close();
console.log(`Seeded sample events and admin ${email}`);
