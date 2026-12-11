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

// Seats are left out on purpose: overwriting them could undo bookings made meanwhile.
export const updateEventSchema = createEventSchema
  .omit({ seatsAvailable: true })
  .partial()
  .refine((changes) => Object.values(changes).some((value) => value !== undefined), 'Change at least one detail');

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const addSeatsSchema = z.object({
  seats: z.number('Seats must be a number').int('Seats must be a whole number').min(1, 'Add at least 1 seat').max(1_000_000),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;

const END_OF_DAY = 'T23:59:59.999Z';
const isDateOnly = (value: string) => !value.includes('T');

// Empty query parameters (?name=) mean "no filter".
const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const dateOrTime = z.union([z.iso.date(), z.iso.datetime({ offset: true })], 'Enter a valid date');
const price = z.coerce.number('Price must be a number').min(0, 'Price cannot be negative');

export const searchEventsSchema = z
  .object({
    name: optional(z.string().trim()),
    venue: optional(z.string().trim()),
    category: optional(category),
    dateFrom: optional(dateOrTime.transform((value) => new Date(value))),
    // A plain end date includes that whole day.
    dateTo: optional(dateOrTime.transform((value) => new Date(isDateOnly(value) ? value + END_OF_DAY : value))),
    minPrice: optional(price),
    maxPrice: optional(price),
  })
  .refine(({ minPrice, maxPrice }) => minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice, {
    path: ['maxPrice'],
    message: 'Maximum price must not be below the minimum',
  })
  .refine(({ dateFrom, dateTo }) => !dateFrom || !dateTo || dateFrom <= dateTo, {
    path: ['dateTo'],
    message: 'End date must not be before the start date',
  });

export type EventFilters = z.infer<typeof searchEventsSchema>;
