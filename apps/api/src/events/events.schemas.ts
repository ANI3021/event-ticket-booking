import { z } from 'zod';
import { eventCategory } from '../database/schema.js';

// Largest value a Postgres integer column can hold.
const MAX_SEATS = 2_147_483_647;

const requiredText = (label: string, max: number) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(max);

const category = z.enum(eventCategory.enumValues, `Category must be one of: ${eventCategory.enumValues.join(', ')}`);

export const createEventSchema = z.object({
  code: requiredText('Event code', 30).toUpperCase(),
  name: requiredText('Name', 150),
  venue: requiredText('Venue', 150),
  category,
  startsAt: z.iso.datetime({ offset: true, message: 'Enter a valid date and time' }).transform((value) => new Date(value)),
  price: z
    .number('Price must be a number')
    .min(0, 'Price cannot be negative')
    .max(1_000_000)
    .multipleOf(0.01, 'Price can have at most two decimals'),
  seatsAvailable: z.number().int('Seats must be a whole number').min(0, 'Seats cannot be negative').max(MAX_SEATS),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
